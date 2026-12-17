'use strict';
/* Aoi Link Mind helper
   - GET/POST /api/read   -> reads a page, PDF or YouTube video and returns clean text
   - GET /api/health      -> liveness check
   - serves Aoi's files (index.html, app.js, style.css, linkbrain.js) so you can open http://localhost:8787
*/
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { fetchLimited, decodeBuffer, assertPublicUrl, LinkError } = require('./lib/net');
const { extractHtml, normalizeText, wordCount } = require('./lib/html');
const { extractPdf } = require('./lib/pdf');
const { parseYouTubeId, extractYouTube } = require('./lib/youtube');
const { TtlLru } = require('./lib/cache');

const PORT = Number(process.env.PORT) || 8787;
const HOST = process.env.HOST || '127.0.0.1';
const MAX_TEXT_CHARS = 400_000;
const cache = new TtlLru(120, Number(process.env.CACHE_TTL_MS) || 15 * 60 * 1000);
const inflight = new Map();

/* ---------- reading ---------- */
function finish(doc, url, finalUrl) {
  let truncated = !!doc.truncated;
  if (doc.text && doc.text.length > MAX_TEXT_CHARS) {
    doc.text = doc.text.slice(0, MAX_TEXT_CHARS);
    truncated = true;
  }
  return {
    ok: true,
    url,
    finalUrl: finalUrl || url,
    kind: doc.kind || 'article',
    platform: doc.platform || '',
    title: (doc.title || '').trim() || new URL(finalUrl || url).hostname,
    siteName: doc.siteName || '',
    author: doc.author || '',
    published: doc.published || '',
    description: doc.description || '',
    lang: doc.lang || '',
    image: doc.image || '',
    duration: doc.duration || 0,
    channel: doc.channel || '',
    views: doc.views || 0,
    videoId: doc.videoId || '',
    pages: doc.pages || 0,
    chapters: doc.chapters || [],
    headings: doc.headings || [],
    transcript: doc.transcript || null,
    segments: doc.segments || [],
    text: doc.text || '',
    wordCount: wordCount(doc.text || ''),
    truncated,
    notes: doc.notes || [],
    method: doc.method || '',
    fetchedAt: new Date().toISOString()
  };
}

function parseIsoDuration(iso) {
  const m = String(iso || '').match(/^P(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)$/);
  return m ? (Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Math.round(Number(m[3] || 0))) : 0;
}

async function readUrl(rawUrl) {
  const url = assertPublicUrl(rawUrl);
  const ytId = parseYouTubeId(url);
  if (ytId) return finish(await extractYouTube(url, ytId), url, url);

  const r = await fetchLimited(url, {
    maxBytes: 14_000_000,
    allow: /text\/|html|xml|json|pdf|markdown|javascript|csv|yaml|octet-stream/
  });
  const finalUrl = r.finalUrl;
  if (r.skipped) {
    const kind = /^(video|audio)\//.test(r.contentType) ? 'media' : 'file';
    return finish(
      {
        kind,
        title: decodeURIComponent(finalUrl.split('/').pop().split('?')[0] || 'File'),
        text: '',
        notes: [
          kind === 'media'
            ? 'This is a direct audio/video file. I can only read pages, PDFs and videos that have captions, not raw media files.'
            : `I cannot read this file type (${r.contentType || 'unknown'}).`
        ]
      },
      url,
      finalUrl
    );
  }

  const ct = r.contentType;
  const isPdf = /pdf/.test(ct) || /\.pdf($|\?)/i.test(finalUrl) || (r.buffer && r.buffer.subarray(0, 5).toString() === '%PDF-');
  if (isPdf) {
    const pdf = await extractPdf(r.buffer);
    return finish(
      {
        kind: 'pdf',
        title: pdf.title || decodeURIComponent(finalUrl.split('/').pop().split('?')[0] || 'PDF'),
        siteName: new URL(finalUrl).hostname.replace(/^www\./, ''),
        author: pdf.author,
        pages: pdf.pages,
        segments: pdf.segments,
        text: pdf.text,
        truncated: r.truncated,
        notes: pdf.text ? [] : ['This PDF has no selectable text (it may be scanned images), so there was nothing to read.']
      },
      url,
      finalUrl
    );
  }

  const body = decodeBuffer(r.buffer, ct);
  if (/html|xml/.test(ct) || /^\s*<(!doctype|html)/i.test(body.slice(0, 200))) {
    const h = extractHtml(body.slice(0, 4_000_000), finalUrl);
    const looksVideo = h.hasVideoData || /vimeo\.com|dailymotion\.com|twitch\.tv|tiktok\.com|bilibili\.com/i.test(finalUrl);
    const notes = [];
    if (looksVideo) notes.push('No transcript is available for this video site, so I only used the page title and description.');
    if (!h.text || wordCount(h.text) < 30) notes.push('This page has very little readable text. It may need JavaScript to load, or be behind a login.');
    return finish(
      {
        kind: looksVideo ? 'video' : 'article',
        platform: looksVideo ? new URL(finalUrl).hostname.replace(/^www\./, '') : '',
        title: h.meta.title,
        siteName: h.meta.siteName,
        author: h.meta.author,
        published: h.meta.published,
        description: h.meta.description,
        lang: h.meta.lang,
        image: h.meta.image,
        duration: parseIsoDuration(h.duration),
        headings: h.headings,
        text: looksVideo && wordCount(h.text) < 60 ? [h.meta.title, h.meta.description, h.text].filter(Boolean).join('\n\n') : h.text,
        method: h.method,
        truncated: r.truncated,
        notes
      },
      url,
      finalUrl
    );
  }

  if (/json/.test(ct)) {
    let pretty = body;
    try {
      pretty = JSON.stringify(JSON.parse(body), null, 2);
    } catch {
      /* keep raw */
    }
    return finish({ kind: 'data', title: decodeURIComponent(finalUrl.split('/').pop() || 'JSON'), text: pretty, truncated: r.truncated }, url, finalUrl);
  }

  return finish(
    {
      kind: 'text',
      title: decodeURIComponent(finalUrl.split('/').pop().split('?')[0] || new URL(finalUrl).hostname),
      siteName: new URL(finalUrl).hostname.replace(/^www\./, ''),
      text: normalizeText(body),
      truncated: r.truncated
    },
    url,
    finalUrl
  );
}

async function readCached(rawUrl, refresh) {
  const key = assertPublicUrl(rawUrl);
  if (!refresh) {
    const hit = cache.get(key);
    if (hit) return { ...hit, cached: true };
  }
  if (inflight.has(key)) return inflight.get(key);
  const p = readUrl(key)
    .then((doc) => {
      cache.set(key, doc);
      return doc;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

/* ---------- tiny rate limiter + concurrency gate ---------- */
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 60;
}
let active = 0;
const MAX_ACTIVE = 6;

/* ---------- http ---------- */
const STATIC = new Map(
  ['index.html', 'app.js', 'style.css', 'linkbrain.js'].map((f) => [
    '/' + f,
    { file: path.join(__dirname, f), type: { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' }[path.extname(f)] }
  ])
);

function send(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'content-type',
    'access-control-allow-methods': 'GET,POST,OPTIONS'
  });
  res.end(body);
}

function readJsonBody(req, limit = 20_000) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new LinkError('BAD_REQUEST', 'Request too large.'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(new LinkError('BAD_REQUEST', 'Invalid JSON.'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  if (req.method === 'OPTIONS') return send(res, 204, {});

  if (u.pathname === '/api/health') return send(res, 200, { ok: true, name: 'aoi-link-mind', version: '1.0.0' });

  if (u.pathname === '/api/read') {
    const ip = req.socket.remoteAddress || 'x';
    if (rateLimited(ip)) return send(res, 429, { ok: false, error: { code: 'RATE_LIMIT', message: 'Too many requests. Please wait a minute.' } });
    if (active >= MAX_ACTIVE) return send(res, 503, { ok: false, error: { code: 'BUSY', message: 'The reader is busy. Try again in a moment.' } });
    active++;
    try {
      let url;
      let refresh = false;
      if (req.method === 'POST') {
        const body = await readJsonBody(req);
        url = body.url;
        refresh = !!body.refresh;
      } else {
        url = u.searchParams.get('url');
        refresh = u.searchParams.get('refresh') === '1';
      }
      if (!url) throw new LinkError('BAD_URL', 'Missing url.');
      const started = Date.now();
      const doc = await readCached(url, refresh);
      return send(res, 200, { ...doc, tookMs: Date.now() - started });
    } catch (err) {
      const status = err instanceof LinkError ? err.status : 500;
      if (!(err instanceof LinkError)) console.error('read error:', err && err.stack ? err.stack : err);
      return send(res, status, {
        ok: false,
        error: { code: err.code || 'INTERNAL', message: err instanceof LinkError ? err.message : 'Something went wrong while reading that link.' }
      });
    } finally {
      active--;
    }
  }

  const asset = STATIC.get(u.pathname === '/' ? '/index.html' : u.pathname);
  if (asset && fs.existsSync(asset.file)) {
    res.writeHead(200, { 'content-type': asset.type, 'cache-control': 'no-cache' });
    return fs.createReadStream(asset.file).pipe(res);
  }
  res.writeHead(404, { 'content-type': 'text/plain' });
  res.end('Not found');
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`\n  Aoi Link Mind is running.\n  Open Aoi at:  http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}\n  Reader API:   http://${HOST}:${PORT}/api/read?url=...\n`);
  });
}

module.exports = { server, readUrl, readCached };
