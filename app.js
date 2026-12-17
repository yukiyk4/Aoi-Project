(function () {
  "use strict";

  const STORAGE_KEY = "aoi_anime_companion_state_v2";
  let memoryFallbackStorage = null;
  let replyTokenCounter = 0;

  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryFallbackStorage;
    }
  }

  function safeStorageSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      memoryFallbackStorage = val;
    }
  }

  function safeStorageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      memoryFallbackStorage = null;
    }
  }

  /* ====================================================================
     1. EXPRESSIONS & ANIMATED PORTRAIT SVG
     ==================================================================== */
  const EXPRESSION_VARIANTS = {
    happy: [
      { id: "happy_cheer", label: "Cheerful ✨", animClass: "anim-cheer-bounce", blush: "0.7", sparkle: true, variantType: "cheer" },
      { id: "happy_star", label: "Starry-Eyed 🌟", animClass: "anim-star-nod", blush: "0.65", sparkle: true, variantType: "star" },
      { id: "happy_radiant", label: "Radiant Beam 🌸", animClass: "anim-radiant-sway", blush: "0.75", sparkle: true, variantType: "radiant" },
      { id: "happy_grin", label: "Playful Grin 😄", animClass: "anim-grin-hop", blush: "0.6", sparkle: true, variantType: "grin" }
    ],
    shy: [
      { id: "shy_blush", label: "Blushing 😳", animClass: "anim-shy-fidget", blush: "0.85", sweat: true, variantType: "blush" },
      { id: "shy_peek", label: "Peeking Shyly 🙈", animClass: "anim-shy-fidget", blush: "0.8", sweat: true, variantType: "peek" },
      { id: "shy_fluster", label: "Flustered 💓", animClass: "anim-shy-fidget", blush: "0.9", sweat: true, variantType: "fluster" }
    ],
    thinking: [
      { id: "think_tilt", label: "Thinking 🤔", animClass: "anim-think-tilt", blush: "0.2", variantType: "tilt" },
      { id: "think_huh", label: "Curious Tilt 🧐", animClass: "anim-think-tilt", blush: "0.25", sweat: true, variantType: "huh" },
      { id: "think_ponder", label: "Pondering 💭", animClass: "anim-think-tilt", blush: "0.15", variantType: "ponder" }
    ],
    surprised: [
      { id: "surprised_pop", label: "Surprised! 😮", animClass: "anim-surprise-jolt", blush: "0.45", sweat: true, variantType: "pop" },
      { id: "surprised_wide", label: "Wide-Eyed 👀", animClass: "anim-surprise-jolt", blush: "0.35", sweat: true, variantType: "wide" },
      { id: "surprised_gasp", label: "Gasped! 😲", animClass: "anim-surprise-jolt", blush: "0.5", sweat: true, variantType: "gasp" }
    ],
    smug: [
      { id: "smug_lean", label: "Smug Tease 😏", animClass: "anim-smug-lean", blush: "0.35", sparkle: true, variantType: "lean" },
      { id: "smug_wink", label: "Sly Wink 😉", animClass: "anim-smug-lean", blush: "0.3", sparkle: true, variantType: "wink" },
      { id: "smug_tease", label: "Confident Grin 😼", animClass: "anim-smug-lean", blush: "0.4", sparkle: true, variantType: "tease" }
    ],
    sleepy: [
      { id: "sleepy_drift", label: "Sleepy 💤", animClass: "anim-sleepy-drift", blush: "0.25", zzz: true, variantType: "drift" },
      { id: "sleepy_yawn", label: "Drowsy 🥱", animClass: "anim-sleepy-drift", blush: "0.3", zzz: true, variantType: "yawn" },
      { id: "sleepy_doze", label: "Dozy 🌙", animClass: "anim-sleepy-drift", blush: "0.2", zzz: true, variantType: "doze" }
    ],
    love: [
      { id: "love_hearts", label: "Heart Eyes 😍", animClass: "anim-love-sway", blush: "0.9", hearts: true, variantType: "hearts" },
      { id: "love_swoon", label: "Swooning 💞", animClass: "anim-love-sway", blush: "0.95", hearts: true, variantType: "swoon" },
      { id: "love_kiss", label: "Blowing a Kiss 😘", animClass: "anim-grin-hop", blush: "0.85", hearts: true, variantType: "kiss" }
    ],
    pouty: [
      { id: "pouty_hmph", label: "Hmph! 😤", animClass: "anim-pout-shake", blush: "0.7", anger: true, variantType: "hmph" },
      { id: "pouty_puff", label: "Puffed Cheeks 😠", animClass: "anim-pout-shake", blush: "0.6", anger: true, puff: true, variantType: "puff" },
      { id: "pouty_turn", label: "Looking Away 😒", animClass: "anim-smug-lean", blush: "0.8", variantType: "turn" }
    ],
    calm: [
      { id: "calm_stare", label: "Calm 😐", animClass: "anim-calm-breathe", blush: "0.1", variantType: "stare" },
      { id: "calm_half", label: "Unbothered 😑", animClass: "anim-calm-breathe", blush: "0.1", variantType: "half" },
      { id: "calm_soft", label: "Gentle Smile 🙂", animClass: "anim-calm-breathe", blush: "0.3", variantType: "soft" }
    ],
    excited: [
      { id: "excited_sparkle", label: "Sparkling! ✨", animClass: "anim-excited-bounce", blush: "0.8", sparkle: true, variantType: "sparkle" },
      { id: "excited_cheer", label: "Hyped! 🎉", animClass: "anim-excited-bounce", blush: "0.75", sparkle: true, variantType: "cheer" }
    ],
    sad: [
      { id: "sad_tear", label: "Teary 🥲", animClass: "anim-sad-slump", blush: "0.4", tear: true, variantType: "tear" },
      { id: "sad_sniffle", label: "Sniffling 😢", animClass: "anim-sad-slump", blush: "0.45", tear: true, variantType: "sniffle" }
    ],
    concerned: [
      { id: "concerned_care", label: "Caring 💙", animClass: "anim-shy-fidget", blush: "0.25", sweat: true, variantType: "care" },
      { id: "concerned_worry", label: "Worried 🥺", animClass: "anim-think-tilt", blush: "0.2", sweat: true, variantType: "worry" },
      { id: "concerned_soft", label: "Gentle Comfort 🫂", animClass: "anim-sleepy-drift", blush: "0.3", variantType: "soft" }
    ]
  };

  let lastVariantId = null;

  function pickExpressionVariant(expression = "happy", preferredVariantId = null) {
    const list = EXPRESSION_VARIANTS[expression] || EXPRESSION_VARIANTS.happy;
    if (preferredVariantId) {
      const found = list.find((v) => v.id === preferredVariantId);
      if (found) return found;
    }
    const candidates = list.length > 1 ? list.filter((v) => v.id !== lastVariantId) : list;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || list[0];
    lastVariantId = chosen.id;
    return chosen;
  }

  function getAoiSVG(expression = "happy", compact = false, variantId = null) {
    const variant = pickExpressionVariant(expression, variantId);
    const vType = variant.variantType;
    const blushOpacity = variant.blush || "0.5";

    const sweatDrop = variant.sweat
      ? `<path class="fx-drip" d="M148 76 C152 84, 154 88, 148 92 C142 88, 144 84, 148 76 Z" fill="#7dd3fc" opacity="0.85"/>`
      : "";
    const sparkle = variant.sparkle
      ? `<path class="fx-twinkle" d="M36 48 L39 55 L46 58 L39 61 L36 68 L33 61 L26 58 L33 55 Z" fill="#fbbf24"/>
         <circle class="fx-twinkle" style="animation-delay:.6s" cx="164" cy="46" r="3" fill="#fb7185"/>`
      : "";
    const zzz = variant.zzz
      ? `<g class="fx-zzz"><text x="146" y="55" font-size="14" font-weight="bold" fill="#818cf8" font-family="sans-serif">Z</text>
         <text x="158" y="42" font-size="11" font-weight="bold" fill="#818cf8" font-family="sans-serif">z</text></g>`
      : "";

    const heart = (cx, cy, s, fill = "#f43f5e", cls = "", delay = 0) =>
      `<g transform="translate(${cx} ${cy}) scale(${s})"><path class="${cls}" style="animation-delay:${delay}s" d="M0 7 C-8 1,-10 -6,-5 -8 C-2 -9,0 -7,0 -5 C0 -7,2 -9,5 -8 C10 -6,8 1,0 7 Z" fill="${fill}"/></g>`;
    const hearts = variant.hearts
      ? heart(40, 66, 0.9, "#fb7185", "fx-float", 0) + heart(160, 70, 0.75, "#f43f5e", "fx-float", 0.9) + heart(150, 36, 0.65, "#fda4af", "fx-float", 1.7)
      : "";
    const anger = variant.anger
      ? `<g class="fx-anger" stroke="#ef4444" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M140 56 Q144 56 144 52"/><path d="M148 52 Q148 56 152 56"/><path d="M152 60 Q148 60 148 64"/><path d="M144 64 Q144 60 140 60"/></g>`
      : "";
    const tears = variant.tear
      ? `<path class="fx-tear" d="M71 116 C74 124, 76 128, 71 132 C66 128, 68 124, 71 116 Z" fill="#7dd3fc"/>
         <path class="fx-tear" style="animation-delay:1.1s" d="M129 116 C132 124, 134 128, 129 132 C124 128, 126 124, 129 116 Z" fill="#7dd3fc"/>`
      : "";
    const puffCheeks = variant.puff
      ? `<ellipse cx="63" cy="121" rx="9" ry="8" fill="#fecdd3" opacity="0.8"/><ellipse cx="137" cy="121" rx="9" ry="8" fill="#fecdd3" opacity="0.8"/>`
      : "";

    let brows = `
      <path d="M66 86 Q78 81 90 85" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <path d="M110 85 Q122 81 134 86" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    `;
    if (expression === "happy" && vType === "star") {
      brows = `
        <path d="M66 83 Q78 77 90 82" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M110 82 Q122 77 134 83" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "shy" || expression === "concerned") {
      brows = `
        <path d="M66 83 Q78 87 90 86" stroke="#312e81" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="M110 86 Q122 87 134 83" stroke="#312e81" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "thinking") {
      brows = `
        <path d="M66 85 Q78 81 90 85" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M110 80 Q122 74 134 80" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "smug") {
      brows = `
        <path d="M66 81 Q78 87 90 88" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M110 88 Q122 87 134 81" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "love") {
      brows = `
        <path d="M66 83 Q78 79 90 84" stroke="#312e81" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        <path d="M110 84 Q122 79 134 83" stroke="#312e81" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "pouty") {
      brows = vType === "turn"
        ? `<path d="M66 85 L90 85" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
           <path d="M110 85 L134 85" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>`
        : `<path d="M64 80 Q78 83 91 91" stroke="#312e81" stroke-width="3" stroke-linecap="round" fill="none"/>
           <path d="M109 91 Q122 83 136 80" stroke="#312e81" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    } else if (expression === "calm") {
      brows = `
        <path d="M66 85 L90 85" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M110 85 L134 85" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "excited") {
      brows = `
        <path d="M66 80 Q78 73 90 79" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M110 79 Q122 73 134 80" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "sad") {
      brows = `
        <path d="M66 88 Q78 85 90 79" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M110 79 Q122 85 134 88" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "surprised") {
      brows = `
        <path d="M66 79 Q78 72 90 78" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M110 78 Q122 72 134 79" stroke="#312e81" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      `;
    }

    let eyes = `
      <ellipse cx="78" cy="105" rx="10.5" ry="12" fill="#1e1b4b"/>
      <ellipse cx="78" cy="107" rx="8.5" ry="9.5" fill="#4f46e5"/>
      <circle cx="78" cy="106" r="4.8" fill="#1e1b4b"/>
      <circle cx="74.5" cy="101" r="3.4" fill="#ffffff"/>
      <circle cx="82" cy="110" r="1.6" fill="#ffffff"/>
      <ellipse cx="122" cy="105" rx="10.5" ry="12" fill="#1e1b4b"/>
      <ellipse cx="122" cy="107" rx="8.5" ry="9.5" fill="#4f46e5"/>
      <circle cx="122" cy="106" r="4.8" fill="#1e1b4b"/>
      <circle cx="118.5" cy="101" r="3.4" fill="#ffffff"/>
      <circle cx="126" cy="110" r="1.6" fill="#ffffff"/>
    `;

    if (expression === "happy") {
      if (vType === "star") {
        eyes = `
          <path d="M78 96 L80.5 102 L87 102.5 L82 106.8 L83.5 113 L78 109.5 L72.5 113 L74 106.8 L69 102.5 L75.5 102 Z" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/>
          <path d="M122 96 L124.5 102 L131 102.5 L126 106.8 L127.5 113 L122 109.5 L116.5 113 L118 106.8 L113 102.5 L119.5 102 Z" fill="#f59e0b" stroke="#b45309" stroke-width="1.2"/>
        `;
      } else if (vType === "radiant") {
        eyes = `
          <path d="M67 106 Q78 92 89 106" stroke="#1e1b4b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
          <path d="M111 106 Q122 92 133 106" stroke="#1e1b4b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
          <circle cx="71" cy="99" r="2" fill="#fb7185"/>
          <circle cx="129" cy="99" r="2" fill="#fb7185"/>
        `;
      } else if (vType === "grin") {
        eyes = `
          <path d="M67 106 Q78 96 89 106" stroke="#1e1b4b" stroke-width="3.4" stroke-linecap="round" fill="none"/>
          <ellipse cx="122" cy="105" rx="10" ry="11" fill="#4f46e5"/>
          <circle cx="122" cy="105" r="4.5" fill="#1e1b4b"/>
          <circle cx="119" cy="101" r="3" fill="#ffffff"/>
        `;
      } else {
        eyes = `
          <path d="M67 107 Q78 94 89 107" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round" fill="none"/>
          <path d="M111 107 Q122 94 133 107" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round" fill="none"/>
        `;
      }
    } else if (expression === "love") {
      if (vType === "hearts") {
        eyes = `
          ${heart(78, 105, 1.25, "#f43f5e", "fx-heartbeat")}<circle cx="73.5" cy="101" r="1.8" fill="#ffffff"/>
          ${heart(122, 105, 1.25, "#f43f5e", "fx-heartbeat", 0.15)}<circle cx="117.5" cy="101" r="1.8" fill="#ffffff"/>
        `;
      } else if (vType === "swoon") {
        eyes = `
          <path d="M67 106 Q78 94 89 106" stroke="#1e1b4b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
          <path d="M111 106 Q122 94 133 106" stroke="#1e1b4b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
        `;
      } else {
        eyes = `
          <ellipse cx="78" cy="105" rx="10" ry="11.5" fill="#1e1b4b"/>
          <ellipse cx="78" cy="107" rx="8" ry="9" fill="#4f46e5"/>
          <circle cx="78" cy="106" r="4.6" fill="#1e1b4b"/>
          <circle cx="74.5" cy="101" r="3.2" fill="#ffffff"/>
          <path d="M111 106 Q122 96 133 106" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round" fill="none"/>
        `;
      }
    } else if (expression === "pouty") {
      if (vType === "puff") {
        eyes = `
          <path d="M68 99 L85 106 L68 113" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <path d="M132 99 L115 106 L132 113" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        `;
      } else if (vType === "turn") {
        eyes = `
          <ellipse cx="78" cy="106" rx="10" ry="10.5" fill="#1e1b4b"/>
          <ellipse cx="82" cy="107" rx="7" ry="8" fill="#4f46e5"/>
          <circle cx="83" cy="107" r="4" fill="#1e1b4b"/>
          <circle cx="80" cy="103" r="2.6" fill="#ffffff"/>
          <ellipse cx="122" cy="106" rx="10" ry="10.5" fill="#1e1b4b"/>
          <ellipse cx="126" cy="107" rx="7" ry="8" fill="#4f46e5"/>
          <circle cx="127" cy="107" r="4" fill="#1e1b4b"/>
          <circle cx="124" cy="103" r="2.6" fill="#ffffff"/>
          <path d="M66 99 L90 99" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
          <path d="M110 99 L134 99" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
        `;
      } else {
        eyes = `
          <ellipse cx="78" cy="108" rx="10" ry="8.5" fill="#1e1b4b"/>
          <ellipse cx="78" cy="109" rx="8" ry="6.5" fill="#4f46e5"/>
          <circle cx="78" cy="109" r="3.8" fill="#1e1b4b"/>
          <circle cx="75" cy="106.5" r="2.4" fill="#ffffff"/>
          <ellipse cx="122" cy="108" rx="10" ry="8.5" fill="#1e1b4b"/>
          <ellipse cx="122" cy="109" rx="8" ry="6.5" fill="#4f46e5"/>
          <circle cx="122" cy="109" r="3.8" fill="#1e1b4b"/>
          <circle cx="119" cy="106.5" r="2.4" fill="#ffffff"/>
          <path d="M65 98 L91 104" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M109 104 L135 98" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round"/>
        `;
      }
    } else if (expression === "calm") {
      if (vType === "half") {
        eyes = `
          <path d="M68 105 A10 8 0 0 0 88 105 Z" fill="#4f46e5"/>
          <circle cx="78" cy="107" r="3.4" fill="#1e1b4b"/>
          <path d="M67 105 L89 105" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M112 105 A10 8 0 0 0 132 105 Z" fill="#4f46e5"/>
          <circle cx="122" cy="107" r="3.4" fill="#1e1b4b"/>
          <path d="M111 105 L133 105" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round"/>
        `;
      } else if (vType === "soft") {
        eyes = `
          <path d="M68 107 Q78 99 88 107" stroke="#1e1b4b" stroke-width="2.8" stroke-linecap="round" fill="none"/>
          <path d="M112 107 Q122 99 132 107" stroke="#1e1b4b" stroke-width="2.8" stroke-linecap="round" fill="none"/>
        `;
      } else {
        eyes = `
          <ellipse cx="78" cy="106" rx="10" ry="11" fill="#1e1b4b"/>
          <ellipse cx="78" cy="107" rx="8" ry="9" fill="#4f46e5"/>
          <circle cx="78" cy="107" r="3" fill="#1e1b4b"/>
          <circle cx="75" cy="103" r="2" fill="#ffffff"/>
          <ellipse cx="122" cy="106" rx="10" ry="11" fill="#1e1b4b"/>
          <ellipse cx="122" cy="107" rx="8" ry="9" fill="#4f46e5"/>
          <circle cx="122" cy="107" r="3" fill="#1e1b4b"/>
          <circle cx="119" cy="103" r="2" fill="#ffffff"/>
        `;
      }
    } else if (expression === "excited") {
      if (vType === "cheer") {
        eyes = `
          <path d="M66 109 Q78 90 90 109" stroke="#1e1b4b" stroke-width="4" stroke-linecap="round" fill="none"/>
          <path d="M110 109 Q122 90 134 109" stroke="#1e1b4b" stroke-width="4" stroke-linecap="round" fill="none"/>
        `;
      } else {
        eyes = `
          <ellipse cx="78" cy="105" rx="12" ry="13.5" fill="#1e1b4b"/>
          <ellipse cx="78" cy="107" rx="10" ry="11" fill="#6366f1"/>
          <circle cx="78" cy="106" r="5.2" fill="#1e1b4b"/>
          <circle cx="73.5" cy="100" r="4" fill="#ffffff"/>
          <circle cx="83" cy="111" r="2.2" fill="#ffffff"/>
          <ellipse cx="122" cy="105" rx="12" ry="13.5" fill="#1e1b4b"/>
          <ellipse cx="122" cy="107" rx="10" ry="11" fill="#6366f1"/>
          <circle cx="122" cy="106" r="5.2" fill="#1e1b4b"/>
          <circle cx="117.5" cy="100" r="4" fill="#ffffff"/>
          <circle cx="127" cy="111" r="2.2" fill="#ffffff"/>
        `;
      }
    } else if (expression === "sad") {
      if (vType === "sniffle") {
        eyes = `
          <path d="M67 105 Q78 113 89 105" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round" fill="none"/>
          <path d="M111 105 Q122 113 133 105" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        `;
      } else {
        eyes = `
          <ellipse cx="78" cy="105" rx="11" ry="12.5" fill="#1e1b4b"/>
          <ellipse cx="78" cy="107" rx="9" ry="10.5" fill="#4f46e5"/>
          <circle cx="78" cy="107" r="4.6" fill="#1e1b4b"/>
          <circle cx="74" cy="101" r="3.8" fill="#ffffff"/>
          <circle cx="82" cy="111" r="2" fill="#ffffff"/>
          <ellipse cx="78" cy="113" rx="8" ry="2.6" fill="#bae6fd" opacity="0.65"/>
          <ellipse cx="122" cy="105" rx="11" ry="12.5" fill="#1e1b4b"/>
          <ellipse cx="122" cy="107" rx="9" ry="10.5" fill="#4f46e5"/>
          <circle cx="122" cy="107" r="4.6" fill="#1e1b4b"/>
          <circle cx="118" cy="101" r="3.8" fill="#ffffff"/>
          <circle cx="126" cy="111" r="2" fill="#ffffff"/>
          <ellipse cx="122" cy="113" rx="8" ry="2.6" fill="#bae6fd" opacity="0.65"/>
        `;
      }
    } else if (expression === "sleepy") {
      eyes = `
        <path d="M67 106 Q78 113 89 106" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <path d="M111 106 Q122 113 133 106" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "smug" && vType === "wink") {
      eyes = `
        <path d="M67 102 L89 102" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="78" cy="107" rx="9" ry="7" fill="#4f46e5"/>
        <circle cx="78" cy="107" r="4" fill="#1e1b4b"/>
        <circle cx="75" cy="104" r="2.4" fill="#ffffff"/>
        <path d="M111 106 Q122 97 133 106" stroke="#1e1b4b" stroke-width="3.4" stroke-linecap="round" fill="none"/>
      `;
    } else if (expression === "smug") {
      eyes = `
        <path d="M67 102 L89 102" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="78" cy="107" rx="9" ry="7" fill="#4f46e5"/>
        <circle cx="78" cy="107" r="4" fill="#1e1b4b"/>
        <circle cx="75" cy="104" r="2.4" fill="#ffffff"/>
        <path d="M111 102 L133 102" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="122" cy="107" rx="9" ry="7" fill="#4f46e5"/>
        <circle cx="122" cy="107" r="4" fill="#1e1b4b"/>
        <circle cx="119" cy="104" r="2.4" fill="#ffffff"/>
      `;
    } else if (expression === "thinking") {
      eyes = `
        <ellipse cx="78" cy="104" rx="10" ry="11" fill="#1e1b4b"/>
        <ellipse cx="76" cy="103" rx="8" ry="8.5" fill="#4f46e5"/>
        <circle cx="73" cy="99" r="3" fill="#ffffff"/>
        <ellipse cx="122" cy="104" rx="10" ry="11" fill="#1e1b4b"/>
        <ellipse cx="120" cy="103" rx="8" ry="8.5" fill="#4f46e5"/>
        <circle cx="117" cy="99" r="3" fill="#ffffff"/>
      `;
    }

    let mouth = `<path d="M93 128 Q100 135 107 128" stroke="#be185d" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
    if (expression === "happy") {
      if (vType === "grin") {
        mouth = `<path d="M90 126 Q100 138 110 126 Q100 130 90 126 Z" fill="#ffffff" stroke="#be185d" stroke-width="2.2" stroke-linejoin="round"/>`;
      } else {
        mouth = `
          <path d="M91 126 Q100 139 109 126 Z" fill="#f43f5e" stroke="#be185d" stroke-width="2" stroke-linejoin="round"/>
          <path d="M94 131 Q100 136 106 131" fill="#fda4af"/>
        `;
      }
    } else if (expression === "shy" || expression === "concerned") {
      mouth = `<path d="M94 131 Q100 127 106 131" stroke="#be185d" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    } else if (expression === "thinking") {
      mouth = `<circle cx="103" cy="130" r="3.2" fill="#be185d"/>`;
    } else if (expression === "surprised") {
      mouth = `<ellipse cx="100" cy="130" rx="5" ry="6.5" fill="#f43f5e" stroke="#be185d" stroke-width="2"/>`;
    } else if (expression === "smug") {
      mouth = `<path d="M92 129 Q101 134 109 125" stroke="#be185d" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
    } else if (expression === "love") {
      if (vType === "kiss") {
        mouth = `<ellipse cx="100" cy="130" rx="3" ry="3.6" fill="#f43f5e"/>${heart(113, 126, 0.7, "#fb7185", "fx-float", 0.3)}`;
      } else if (vType === "swoon") {
        mouth = `<path d="M91 128 Q96 133 100 128 Q104 123 109 128" stroke="#be185d" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
      } else {
        mouth = `<path d="M91 126 Q100 139 109 126 Z" fill="#f43f5e" stroke="#be185d" stroke-width="2" stroke-linejoin="round"/>`;
      }
    } else if (expression === "pouty") {
      if (vType === "puff") {
        mouth = `<ellipse cx="100" cy="131" rx="4" ry="2.6" fill="#f43f5e"/>`;
      } else if (vType === "turn") {
        mouth = `<path d="M94 132 Q100 129 106 132" stroke="#be185d" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
      } else {
        mouth = `<path d="M92 134 Q100 126 108 134" stroke="#be185d" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
      }
    } else if (expression === "calm") {
      if (vType === "soft") {
        mouth = `<path d="M94 128 Q100 133 106 128" stroke="#be185d" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
      } else if (vType === "half") {
        mouth = `<path d="M95 131 Q100 129 105 131" stroke="#be185d" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
      } else {
        mouth = `<path d="M94 130 L106 130" stroke="#be185d" stroke-width="2.6" stroke-linecap="round"/>`;
      }
    } else if (expression === "excited") {
      mouth = `<path d="M88 124 Q100 144 112 124 Z" fill="#f43f5e" stroke="#be185d" stroke-width="2" stroke-linejoin="round"/><path d="M93 133 Q100 139 107 133" fill="#fda4af"/>`;
    } else if (expression === "sad") {
      mouth = vType === "sniffle"
        ? `<path d="M94 133 Q100 127 106 133" stroke="#be185d" stroke-width="2.4" stroke-linecap="round" fill="none"/>`
        : `<path d="M92 133 Q96 128 100 133 Q104 138 108 133" stroke="#be185d" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
    } else if (expression === "sleepy") {
      mouth = `<ellipse cx="100" cy="130" rx="3.5" ry="2.5" fill="#f43f5e"/>`;
    }

    const viewBox = compact ? "35 28 130 130" : "0 0 200 200";
    return `
      <svg class="${variant.animClass || ""}" viewBox="${viewBox}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#818cf8"/>
            <stop offset="55%" stop-color="#a855f7"/>
            <stop offset="100%" stop-color="#f43f5e"/>
          </linearGradient>
          <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fff1f2"/>
            <stop offset="100%" stop-color="#ffe4e6"/>
          </linearGradient>
          <linearGradient id="outfitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#312e81"/>
            <stop offset="100%" stop-color="#4c1d95"/>
          </linearGradient>
        </defs>
        <path d="M44 82 C36 125, 42 162, 54 182 L146 182 C158 162, 164 125, 156 82 C152 44, 128 28, 100 28 C72 28, 48 44, 44 82 Z" fill="url(#hairGrad)"/>
        <path d="M52 178 C58 154, 76 146, 100 146 C124 146, 142 154, 148 178 L152 198 L48 198 Z" fill="url(#outfitGrad)"/>
        <path d="M74 148 L100 172 L126 148 L118 144 L100 160 L82 144 Z" fill="#ffffff"/>
        <path d="M95 166 L105 166 L107 186 L100 192 L93 186 Z" fill="#f43f5e"/>
        <rect x="89" y="132" width="22" height="22" rx="8" fill="url(#skinGrad)"/>
        <path d="M56 88 C56 54, 76 40, 100 40 C124 40, 144 54, 144 88 C144 118, 125 138, 100 138 C75 138, 56 118, 56 88 Z" fill="url(#skinGrad)"/>
        <ellipse cx="71" cy="119" rx="10" ry="5.5" fill="#fb7185" opacity="${blushOpacity}"/>
        <ellipse cx="129" cy="119" rx="10" ry="5.5" fill="#fb7185" opacity="${blushOpacity}"/>
        ${brows}
        <g class="eye-drift"><g class="eye-blink-group">${eyes}</g></g>
        <path d="M99 114 L98 119 L101 120" stroke="#e11d48" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        ${mouth}
        <path class="hair-front" d="M54 88 C56 50, 78 34, 102 34 C126 34, 146 50, 146 88 C140 72, 132 64, 125 88 C119 68, 112 62, 103 92 C96 68, 86 64, 76 92 C70 72, 62 68, 54 88 Z" fill="url(#hairGrad)"/>
        <circle cx="55" cy="64" r="7" fill="#f43f5e"/>
        <circle cx="145" cy="64" r="7" fill="#f43f5e"/>
        ${puffCheeks}
        ${sweatDrop}
        ${sparkle}
        ${zzz}
        ${hearts}
        ${anger}
        ${tears}
      </svg>
    `;
  }

  /* ====================================================================
     2. TOPICS, FACTS & TRIVIA
     ==================================================================== */
  const TOPIC_KNOWLEDGE = {
    coding: {
      label: "Coding & Tech",
      keywords: ["code", "coding", "program", "programming", "javascript", "js", "python", "html", "css", "bug", "debug", "api", "algorithm", "function", "git", "linux", "react", "database", "ai", "computer"],
      replies: [
        "Ooh, coding! Half the magic is breaking a giant problem into tiny pieces—and the other half is spotting a missing bracket after 20 minutes.",
        "Programming feels like giving super-literal instructions to a very fast assistant. What language or project are you tinkering with?",
        "Debugging is basically detective work with console logs and coffee. What kind of error or idea are you working on?"
      ]
    },
    anime: {
      label: "Anime & Gaming",
      keywords: ["anime", "manga", "game", "gaming", "gamer", "boss", "level", "quest", "rpg", "character", "op", "episode", "soundtrack", "ost", "cozy", "speedrun"],
      replies: [
        "Anime and games are peak comfort! I'm always down for slice-of-life warmth, plot twists, or hype boss fights.",
        "Are you playing anything right now or watching a show? Tell me the vibe—cozy, action-packed, or dramatic?",
        "A good soundtrack or memorable opening theme can instantly level up a story. What's a favorite of yours?"
      ]
    },
    food: {
      label: "Food & Snacks",
      keywords: ["food", "eat", "hungry", "snack", "ramen", "sushi", "coffee", "tea", "matcha", "boba", "cake", "pizza", "noodles", "cook", "cooking", "breakfast", "lunch", "dinner"],
      replies: [
        "Did someone say food?! Warm ramen, iced matcha, or late-night snacks always sound tempting.",
        "Are you craving something savory or sweet right now? I'm officially taking food recommendations!",
        "Cooking or grabbing takeout—either way, good food makes a rough day way lighter."
      ]
    },
    study: {
      label: "Study & Work",
      keywords: ["study", "studying", "exam", "test", "homework", "assignment", "work", "job", "project", "deadline", "focus", "productive", "school", "college", "university"],
      replies: [
        "Focus mode! Even a short 20-minute sprint can build momentum without burning you out.",
        "Don't forget to stretch and drink water while you tackle your tasks. What are you working on today?",
        "Big deadlines can feel heavy all at once—pick just one small step to start with and go from there."
      ]
    },
    sleep: {
      label: "Rest & Sleep",
      keywords: ["sleep", "sleeping", "tired", "sleepy", "exhausted", "nap", "night", "midnight", "late", "awake", "insomnia", "rest"],
      replies: [
        "You sound a little worn out! A short rest or winding down with calm music can do wonders.",
        "If it's getting late where you are, don't push yourself too hard—rest isn't wasted time.",
        "Even a quick breather away from the screen helps clear mental fog."
      ]
    },
    feelings: {
      label: "Feelings & Life",
      keywords: ["feel", "feeling", "mood", "happy", "sad", "stressed", "anxious", "nervous", "bored", "lonely", "excited", "angry", "upset", "okay", "ok"],
      replies: [
        "Thanks for being real with me about how you're feeling. I'm right here to listen or distract you.",
        "Moods can shift a lot over a day. Want to talk through what's on your mind, or switch to something light?",
        "No pressure to keep everything bottled up—we can take things at your pace."
      ]
    }
  };

  const FUN_FACTS = [
    "Honey never spoils—archaeologists have found pots of honey in ancient tombs that were still edible.",
    "Octopuses have three hearts, nine brains, and blue copper-based blood.",
    "Bananas are berries botanically, while strawberries aren't!",
    "Wombat poop is cube-shaped, which helps keep it from rolling away.",
    "Sharks have existed longer than trees on Earth."
  ];

  const TRIVIA_BANK = [
    { q: "Which planet in our solar system is famous for its prominent ring system?", a: ["saturn"], hint: "It's the sixth planet from the Sun." },
    { q: "What programming language shares its name with a large constrictor snake and is popular for data & scripting?", a: ["python"], hint: "Starts with P and has 6 letters." },
    { q: "How many sides does a hexagon have?", a: ["6", "six"], hint: "More than a pentagon, fewer than a heptagon." },
    { q: "What is the chemical symbol for water?", a: ["h2o"], hint: "Two hydrogens and one oxygen." }
  ];

  /* ====================================================================
     3. STATE & PERSISTENCE
     ==================================================================== */
  const defaultState = {
    theme: "light",
    affection: 38,
    expression: "happy",
    expressionVariant: "happy_cheer",
    moodLabel: "Cheerful ✨",
    lastTopic: "general",
    activeGame: null,
    settings: {
      hideScrollbars: false,
      autoScroll: true,
      compactChat: false,
      showIntents: false,
      fontSize: "14px",
      persona: "balanced",
      typingSpeed: "natural",
      memoryCallbacks: true,
      webLookup: false,
      contextSpan: 30,
      aiEnabled: false,
      aiPreset: "ollama",
      aiEndpoint: "http://localhost:11434/v1/chat/completions",
      aiModel: "llama3.2",
      aiKey: "",
      linkServer: "",
      linkFallback: null,
      linkLocalHelper: null,
      linkReaderUrl: "",
      linkAutoRead: true,
      linkToken: ""
    },
    links: [],
    activeLinkId: null,
    profile: {
      name: "",
      location: "",
      role: "",
      likes: [],
      dislikes: []
    },
    customBranches: [],
    branchOverrides: {},
    memories: [],
    topicLogs: [],
    customRules: [],
    messages: []
  };

  function createId() {
    return "id_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function nowStamp() {
    const d = new Date();
    return {
      date: d.toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" }),
      time: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      ts: d.getTime()
    };
  }

  function loadState() {
    try {
      const raw = safeStorageGet(STORAGE_KEY);
      if (!raw) {
        const initial = cloneObj(defaultState);
        initial.messages.push({
          sender: "aoi",
          text: "Hey there! I'm **Aoi** 🌸 I run right here in your browser with zero external APIs. Tell me your name, ask a math question, paste a link, or say hi!",
          intent: "greeting",
          expression: "happy",
          variantId: "happy_cheer",
          time: nowStamp().time
        });
        return initial;
      }
      const parsed = JSON.parse(raw);
      return {
        ...cloneObj(defaultState),
        ...parsed,
        settings: { ...cloneObj(defaultState.settings), ...(parsed.settings || {}) },
        profile: { ...cloneObj(defaultState.profile), ...(parsed.profile || {}) },
        customBranches: Array.isArray(parsed.customBranches) ? parsed.customBranches : [],
        branchOverrides: parsed.branchOverrides && typeof parsed.branchOverrides === "object" ? parsed.branchOverrides : {},
        memories: Array.isArray(parsed.memories) ? parsed.memories : [],
        topicLogs: Array.isArray(parsed.topicLogs) ? parsed.topicLogs : [],
        customRules: Array.isArray(parsed.customRules) ? parsed.customRules : [],
        messages: Array.isArray(parsed.messages) ? parsed.messages : []
      };
    } catch {
      return cloneObj(defaultState);
    }
  }

  let state = loadState();

  function saveState() {
    safeStorageSet(STORAGE_KEY, JSON.stringify(state));
  }

  /* ====================================================================
     4. DOM REFERENCES & HELPERS
     ==================================================================== */
  const els = {
    portraitContainer: document.getElementById("portraitContainer"),
    mobileMiniAvatar: document.getElementById("mobileMiniAvatar"),
    typingAvatar: document.getElementById("typingAvatar"),
    moodBadge: document.getElementById("moodBadge"),
    bondRankLabel: document.getElementById("bondRankLabel"),
    affectionBar: document.getElementById("affectionBar"),
    affectionValue: document.getElementById("affectionValue"),
    activeTopicLabel: document.getElementById("activeTopicLabel"),
    headerStatusText: document.getElementById("headerStatusText"),
    messagesContainer: document.getElementById("messagesContainer"),
    typingIndicator: document.getElementById("typingIndicator"),
    chatForm: document.getElementById("chatForm"),
    messageInput: document.getElementById("messageInput"),
    statusBanner: document.getElementById("statusBanner"),
    statusBannerText: document.getElementById("statusBannerText"),
    dismissBannerBtn: document.getElementById("dismissBannerBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIcon: document.getElementById("themeIcon"),

    teachModal: document.getElementById("teachModal"),
    openTeachBtn: document.getElementById("openTeachBtn"),
    teachForm: document.getElementById("teachForm"),
    teachTriggerInput: document.getElementById("teachTriggerInput"),
    teachReplyInput: document.getElementById("teachReplyInput"),
    teachCountLabel: document.getElementById("teachCountLabel"),
    customRulesList: document.getElementById("customRulesList"),

    vaultModal: document.getElementById("vaultModal"),
    openVaultBtn: document.getElementById("openVaultBtn"),
    openVaultFromSettingsBtn: document.getElementById("openVaultFromSettingsBtn"),
    addNeuralBranchBtn: document.getElementById("addNeuralBranchBtn"),
    neuralBranchEditor: document.getElementById("neuralBranchEditor"),
    branchEditorHeading: document.getElementById("branchEditorHeading"),
    closeBranchEditorBtn: document.getElementById("closeBranchEditorBtn"),
    neuralBranchNameInput: document.getElementById("neuralBranchNameInput"),
    saveNeuralBranchBtn: document.getElementById("saveNeuralBranchBtn"),
    vaultCategoryFilters: document.getElementById("vaultCategoryFilters"),
    resetNeuroLayoutBtn: document.getElementById("resetNeuroLayoutBtn"),
    vaultSearchInput: document.getElementById("vaultSearchInput"),
    neuroCanvas: document.getElementById("neuroCanvas"),
    neuroViewport: document.getElementById("neuroViewport"),
    neuroLinksSvg: document.getElementById("neuroLinksSvg"),
    neuroNodesLayer: document.getElementById("neuroNodesLayer"),
    neuroZoomLabel: document.getElementById("neuroZoomLabel"),
    zoomInBtn: document.getElementById("zoomInBtn"),
    zoomOutBtn: document.getElementById("zoomOutBtn"),
    zoomResetBtn: document.getElementById("zoomResetBtn"),
    vaultSummaryInspector: document.getElementById("vaultSummaryInspector"),
    inspectorBadge: document.getElementById("inspectorBadge"),
    inspectorClusterTag: document.getElementById("inspectorClusterTag"),
    inspectorRenameBranchBtn: document.getElementById("inspectorRenameBranchBtn"),
    inspectorDeleteBtn: document.getElementById("inspectorDeleteBtn"),
    inspectorBranchReassignRow: document.getElementById("inspectorBranchReassignRow"),
    inspectorBranchSelect: document.getElementById("inspectorBranchSelect"),
    applyBranchReassignBtn: document.getElementById("applyBranchReassignBtn"),
    inspectorTitle: document.getElementById("inspectorTitle"),
    inspectorMeta: document.getElementById("inspectorMeta"),
    inspectorSummaryText: document.getElementById("inspectorSummaryText"),
    inspectorUsageNote: document.getElementById("inspectorUsageNote"),
    closeInspectorBtn: document.getElementById("closeInspectorBtn"),

    settingsModal: document.getElementById("settingsModal"),
    settingsTabs: document.getElementById("settingsTabs"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    frontBasicsCount: document.getElementById("frontBasicsCount"),
    frontKnownName: document.getElementById("frontKnownName"),
    frontKnownBasics: document.getElementById("frontKnownBasics"),
    frontKnownHobbies: document.getElementById("frontKnownHobbies"),
    frontOpenVaultBtn: document.getElementById("frontOpenVaultBtn"),
    settingHideScrollbars: document.getElementById("settingHideScrollbars"),
    settingAutoScroll: document.getElementById("settingAutoScroll"),
    settingCompactChat: document.getElementById("settingCompactChat"),
    settingShowIntents: document.getElementById("settingShowIntents"),
    settingFontSize: document.getElementById("settingFontSize"),
    settingPersona: document.getElementById("settingPersona"),
    settingTypingSpeed: document.getElementById("settingTypingSpeed"),
    settingMemoryCallbacks: document.getElementById("settingMemoryCallbacks"),
    settingWebLookup: document.getElementById("settingWebLookup"),
    settingContextSpan: document.getElementById("settingContextSpan"),
    settingsFactCount: document.getElementById("settingsFactCount"),
    settingsFactList: document.getElementById("settingsFactList"),

    webLinkInput: document.getElementById("webLinkInput"),
    learnWebLinkBtn: document.getElementById("learnWebLinkBtn"),
    webLinkStatus: document.getElementById("webLinkStatus"),
    videoLinkInput: document.getElementById("videoLinkInput"),
    videoNotesInput: document.getElementById("videoNotesInput"),
    learnVideoLinkBtn: document.getElementById("learnVideoLinkBtn"),
    videoLinkStatus: document.getElementById("videoLinkStatus"),

    manualFactInput: document.getElementById("manualFactInput"),
    addFactBtn: document.getElementById("addFactBtn"),
    exportBrainBtn: document.getElementById("exportBrainBtn"),
    importBrainBtn: document.getElementById("importBrainBtn"),
    importBrainFileInput: document.getElementById("importBrainFileInput"),
    clearChatBtn: document.getElementById("clearChatBtn"),
    resetAllDataBtn: document.getElementById("resetAllDataBtn"),

    infoDialogModal: document.getElementById("infoDialogModal"),
    infoDialogTitle: document.getElementById("infoDialogTitle"),
    infoDialogBody: document.getElementById("infoDialogBody"),
    infoDialogCancelBtn: document.getElementById("infoDialogCancelBtn"),
    infoDialogOkBtn: document.getElementById("infoDialogOkBtn")
  };

  const aiEls = {
    enabled: document.getElementById("settingAiEnabled"),
    preset: document.getElementById("settingAiPreset"),
    endpoint: document.getElementById("settingAiEndpoint"),
    model: document.getElementById("settingAiModel"),
    key: document.getElementById("settingAiKey"),
    testBtn: document.getElementById("testAiBtn"),
    status: document.getElementById("aiStatus")
  };

  function showBanner(msg) {
    if (!els.statusBanner || !els.statusBannerText) return;
    els.statusBannerText.textContent = msg;
    els.statusBanner.classList.remove("hidden");
  }

  function showDialog(title, body, withCancel = false) {
    return new Promise((resolve) => {
      els.infoDialogTitle.textContent = title;
      els.infoDialogBody.textContent = body;
      els.infoDialogCancelBtn.classList.toggle("hidden", !withCancel);
      els.infoDialogModal.classList.add("open");

      const cleanup = (result) => {
        els.infoDialogModal.classList.remove("open");
        els.infoDialogOkBtn.removeEventListener("click", onOk);
        els.infoDialogCancelBtn.removeEventListener("click", onCancel);
        resolve(result);
      };
      const onOk = () => cleanup(true);
      const onCancel = () => cleanup(false);

      els.infoDialogOkBtn.addEventListener("click", onOk);
      els.infoDialogCancelBtn.addEventListener("click", onCancel);
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMessageText(text) {
    let safe = escapeHtml(text);
    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/`([^`]+)`/g, "<code class='px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 text-xs'>$1</code>");
    safe = safe.replace(/\[([^\]]{1,80})\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="underline font-semibold">$1</a>');
    safe = safe.replace(/\n/g, "<br>");
    return safe;
  }

  /* ====================================================================
     5. MOOD, THEME & SETTINGS
     ==================================================================== */
  function setMood(expression, moodLabel, variantId = null) {
    let expr = expression;
    let label = moodLabel;
    if (!variantId) {
      const mapped = mapExpressionForPersona(expression);
      if (mapped !== expression) {
        expr = mapped;
        label = undefined;
      }
    }
    const picked = pickExpressionVariant(expr, variantId);
    state.expression = expr;
    state.expressionVariant = picked.id;
    state.moodLabel = label || picked.label;
    renderCharacterUI();
  }

  function adjustAffection(delta) {
    state.affection = Math.max(0, Math.min(100, state.affection + delta));
  }

  function getBondRank(pts) {
    if (pts < 20) return "Lv.1 Shy Acquaintance";
    if (pts < 45) return "Lv.2 Friendly";
    if (pts < 75) return "Lv.3 Close Buddy";
    return "Lv.4 Bestie ✨";
  }

  function renderFrontMemoryBank() {
    if (!els.frontBasicsCount || !els.frontKnownName || !els.frontKnownBasics || !els.frontKnownHobbies) return;

    const nameVal = state.profile.name ? state.profile.name : "Not told yet";
    const basicsList = [];
    if (state.profile.location) basicsList.push(state.profile.location);
    if (state.profile.role) basicsList.push(state.profile.role);

    const hobbyMatches = state.profile.likes.filter((item) =>
      /\b(hobby|hobbies|draw|drawing|sketch|paint|painting|read|reading|game|gaming|play|music|sing|cook|cooking|bake|baking|anime|manga|photo|photography|garden|gardening|run|running|swim|swimming|hike|hiking|chess|code|coding|craft|crafts)\b/i.test(item)
    );
    const hobbiesDisplay = hobbyMatches.length
      ? hobbyMatches.slice(0, 2).join(", ")
      : state.profile.likes.length
      ? state.profile.likes.slice(0, 2).join(", ")
      : "None yet";

    let knownCount = 0;
    if (state.profile.name) knownCount += 1;
    if (basicsList.length) knownCount += basicsList.length;
    if (state.profile.likes.length) knownCount += Math.min(state.profile.likes.length, 3);

    els.frontBasicsCount.textContent = `${knownCount} known`;
    els.frontKnownName.textContent = nameVal;
    els.frontKnownBasics.textContent = basicsList.length ? basicsList.join(" • ") : "None yet";
    els.frontKnownHobbies.textContent = hobbiesDisplay;
  }

  function renderCharacterUI() {
    const variantId = state.expressionVariant || null;
    const fullSvg = getAoiSVG(state.expression, false, variantId);
    const compactSvg = getAoiSVG(state.expression, true, variantId);

    els.portraitContainer.innerHTML = fullSvg;
    els.mobileMiniAvatar.innerHTML = compactSvg;
    els.typingAvatar.innerHTML = compactSvg;

    const currentVariant = (EXPRESSION_VARIANTS[state.expression] || EXPRESSION_VARIANTS.happy).find(
      (v) => v.id === state.expressionVariant
    );
    els.portraitContainer.className = "aoi-svg-wrapper " + ((currentVariant && currentVariant.animClass) || "");
    els.moodBadge.textContent = state.moodLabel || (currentVariant ? currentVariant.label : "Cheerful ✨");
    els.bondRankLabel.textContent = getBondRank(state.affection);
    els.affectionValue.textContent = state.affection;
    els.affectionBar.style.width = `${state.affection}%`;

    const topicObj = TOPIC_KNOWLEDGE[state.lastTopic];
    els.activeTopicLabel.textContent = topicObj ? topicObj.label : "General";

    const namePart = state.profile.name ? `Chatting with ${state.profile.name}` : "Ready to chat";
    const webPart = aiConfigured() ? "Smart AI ON" : state.settings.webLookup ? "Web Lookup ON" : "Offline Mode";
    els.headerStatusText.textContent = `${namePart} • ${webPart}`;
    renderFrontMemoryBank();
  }

  function applySettingsToDOM() {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
    if (els.themeIcon) els.themeIcon.textContent = state.theme === "dark" ? "☀️" : "🌙";

    document.documentElement.classList.toggle("hide-scrollbars", !!state.settings.hideScrollbars);
    document.body.classList.toggle("compact-chat", !!state.settings.compactChat);
    document.documentElement.style.setProperty("--font-chat-size", state.settings.fontSize || "14px");

    if (els.settingHideScrollbars) els.settingHideScrollbars.checked = !!state.settings.hideScrollbars;
    if (els.settingAutoScroll) els.settingAutoScroll.checked = !!state.settings.autoScroll;
    if (els.settingCompactChat) els.settingCompactChat.checked = !!state.settings.compactChat;
    if (els.settingShowIntents) els.settingShowIntents.checked = !!state.settings.showIntents;
    if (els.settingFontSize) els.settingFontSize.value = state.settings.fontSize || "14px";
    if (els.settingTypingSpeed) els.settingTypingSpeed.value = state.settings.typingSpeed || "natural";
    if (els.settingMemoryCallbacks) els.settingMemoryCallbacks.checked = !!state.settings.memoryCallbacks;
    if (els.settingWebLookup) els.settingWebLookup.checked = !!state.settings.webLookup;
    if (els.settingContextSpan) els.settingContextSpan.value = String(state.settings.contextSpan || 30);
    if (aiEls.enabled) aiEls.enabled.checked = !!state.settings.aiEnabled;
    if (aiEls.preset) aiEls.preset.value = state.settings.aiPreset || "ollama";
    if (aiEls.endpoint) aiEls.endpoint.value = state.settings.aiEndpoint || "";
    if (aiEls.model) aiEls.model.value = state.settings.aiModel || "";
    if (aiEls.key) aiEls.key.value = state.settings.aiKey || "";
    const lsv = document.getElementById("settingLinkServer");
    if (lsv) lsv.value = state.settings.linkServer || "";
    const ltk = document.getElementById("settingLinkToken");
    if (ltk) ltk.value = state.settings.linkToken || "";
    const lfb = document.getElementById("settingLinkFallback");
    if (lfb) lfb.checked = useFallback();
    const lar = document.getElementById("settingLinkAutoRead");
    if (lar) lar.checked = state.settings.linkAutoRead !== false;

    renderSettingsFactsList();
    renderPersonaUI();
  }

  function renderSettingsFactsList() {
    if (!els.settingsFactList || !els.settingsFactCount) return;
    const factEntries = state.memories.filter((m) => m.category === "fact");
    els.settingsFactCount.textContent = String(factEntries.length);

    if (!factEntries.length) {
      els.settingsFactList.innerHTML = `<span class="text-xs text-[var(--text-muted)]">No saved facts yet. Add one below or chat with Aoi.</span>`;
      return;
    }

    els.settingsFactList.innerHTML = factEntries
      .map(
        (f) => `
      <span class="fact-pill">
        <span>${escapeHtml(f.title)}</span>
        <button type="button" data-remove-fact-id="${f.id}" title="Remove fact">&times;</button>
      </span>
    `
      )
      .join("");
  }

  /* ====================================================================
     6. NLP, MATH, MEMORY & LINK HELPERS
     ==================================================================== */
  function tokenize(text) {
    return String(text || "").toLowerCase().match(/[a-z0-9']+/g) || [];
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[a.length][b.length];
  }

  function analyzeSentiment(text) {
    const words = tokenize(text);
    const pos = new Set(["love", "loved", "loving", "great", "awesome", "amazing", "good", "nice", "sweet", "cute", "yay", "fun", "cool", "happy", "glad", "thanks", "thank"]);
    const neg = new Set(["sad", "bad", "terrible", "awful", "hate", "hated", "tired", "exhausted", "stressed", "anxious", "upset", "angry", "bored", "lonely", "hard", "rough"]);
    const negators = new Set(["not", "no", "never", "don't", "dont", "can't", "cant", "hardly"]);

    let score = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const prevNeg = i > 0 && negators.has(words[i - 1]);
      if (pos.has(w)) score += prevNeg ? -1.5 : 1.5;
      if (neg.has(w)) score += prevNeg ? 1.2 : -1.5;
    }
    return score;
  }

  function reflectPronouns(fragment) {
    return String(fragment || "")
      .replace(/\bmy\b/gi, "your")
      .replace(/\byour\b/gi, "my")
      .replace(/\bi am\b/gi, "you are")
      .replace(/\bi'm\b/gi, "you're")
      .replace(/\bi\b/gi, "you")
      .replace(/\bme\b/gi, "you")
      .trim();
  }

  function evaluateMathExpression(raw) {
    const cleaned = raw
      .replace(/what(?:'s| is)\s+/i, "")
      .replace(/calculate\s+/i, "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/\^/g, "**")
      .trim();

    if (!/^[0-9+\-*/().%\s*]+$/.test(cleaned)) return null;
    const hasOperator = /[+\-*/%]/.test(cleaned.replace(/^\s*[+-]\d+(\.\d+)?\s*$/, ""));
    if (!hasOperator) return null;

    let pos = 0;
    const s = cleaned.replace(/\s+/g, "");

    function parseExpression() {
      let val = parseTerm();
      while (pos < s.length && (s[pos] === "+" || s[pos] === "-")) {
        const op = s[pos++];
        const rhs = parseTerm();
        val = op === "+" ? val + rhs : val - rhs;
      }
      return val;
    }
    function parseTerm() {
      let val = parseFactor();
      while (pos < s.length && (s[pos] === "*" || s[pos] === "/" || s[pos] === "%")) {
        const op = s[pos++];
        const rhs = parseFactor();
        if (op === "/") {
          if (rhs === 0) throw new Error("Division by zero");
          val /= rhs;
        } else if (op === "%") {
          val %= rhs;
        } else {
          val *= rhs;
        }
      }
      return val;
    }
    function parseFactor() {
      if (s[pos] === "+") { pos++; return parseFactor(); }
      if (s[pos] === "-") { pos++; return -parseFactor(); }
      if (s[pos] === "(") {
        pos++;
        const val = parseExpression();
        if (s[pos] !== ")") throw new Error("Unmatched parenthesis");
        pos++;
        return val;
      }
      const start = pos;
      while (pos < s.length && /[0-9.]/.test(s[pos])) pos++;
      if (start === pos) throw new Error("Expected number");
      const num = Number(s.slice(start, pos));
      if (Number.isNaN(num)) throw new Error("Invalid number");
      return num;
    }

    try {
      const result = parseExpression();
      if (pos !== s.length || !Number.isFinite(result)) return null;
      return Number.isInteger(result) ? String(result) : String(Math.round(result * 1e6) / 1e6);
    } catch {
      return null;
    }
  }

  function addMemoryEntry({ category, title, summary, url = "", topic = "General" }) {
    const stamp = nowStamp();
    const entry = {
      id: createId(),
      category,
      title,
      summary,
      url,
      topic,
      date: stamp.date,
      time: stamp.time,
      ts: stamp.ts
    };
    state.memories.unshift(entry);
    if (state.memories.length > 200) state.memories.length = 200;
    return entry;
  }

  function recordTopicLog(topicKey, sampleText) {
    const label = TOPIC_KNOWLEDGE[topicKey]?.label || "General Chat";
    const lastLog = state.topicLogs[0];
    if (lastLog && lastLog.topic === label && Date.now() - (lastLog.ts || 0) < 120000) return;
    const stamp = nowStamp();
    state.topicLogs.unshift({
      id: createId(),
      category: "topic",
      topic: label,
      sampleText: sampleText.slice(0, 120),
      date: stamp.date,
      time: stamp.time,
      ts: stamp.ts
    });
    if (state.topicLogs.length > 100) state.topicLogs.length = 100;
  }

  function extractLongTermMemories(text) {
    const learnedNotes = [];

    const nameMatch = text.match(/\b(?:my name is|call me|i'm|i am)\s+([a-zA-Z]{2,24})\b/i);
    if (
      nameMatch &&
      !["a", "an", "the", "tired", "happy", "sad", "bored", "hungry", "ready", "here", "fine", "okay", "ok", "coding", "studying", "working"].includes(
        nameMatch[1].toLowerCase()
      )
    ) {
      const cleanName = nameMatch[1][0].toUpperCase() + nameMatch[1].slice(1).toLowerCase();
      state.profile.name = cleanName;
      learnedNotes.push(`User's name is ${cleanName}`);
      addMemoryEntry({
        category: "fact",
        title: `Name: ${cleanName}`,
        summary: `You introduced yourself as ${cleanName}, so Aoi remembers your name during chat.`,
        topic: "Profile"
      });
    }

    const locMatch = text.match(/\b(?:i live in|i'm from|i am from)\s+([a-zA-Z\s]{2,35}?)(?:[.!?,]|$)/i);
    if (locMatch) {
      const loc = locMatch[1].trim();
      state.profile.location = loc;
      learnedNotes.push(`User is from/lives in ${loc}`);
      addMemoryEntry({
        category: "fact",
        title: `Location: ${loc}`,
        summary: `You mentioned being from or living in ${loc}.`,
        topic: "Basics"
      });
    }

    const roleMatch = text.match(/(?<!should |can |could |would |do |will |shall )\b(?:i am a|i'm a|my job is|i work as a|i study)\s+([a-zA-Z\s-]{2,35}?)(?:[.!?,]|$)/i);
    if (roleMatch && !["name", "fan", "beginner", "little"].includes(roleMatch[1].trim().toLowerCase())) {
      const role = roleMatch[1].trim();
      state.profile.role = role;
      learnedNotes.push(`User is ${role}`);
      addMemoryEntry({
        category: "fact",
        title: `Role: ${role}`,
        summary: `You shared that your role or focus is ${role}.`,
        topic: "Basics"
      });
    }

    const likeMatch = text.match(/\b(?:my hobby is|my hobbies are|i really like|i love|i like|i enjoy)\s+([a-zA-Z0-9\s-]{2,40}?)(?:[.!?,]|$)/i);
    if (likeMatch) {
      const item = likeMatch[1].trim();
      if (!state.profile.likes.includes(item)) {
        state.profile.likes.unshift(item);
        state.profile.likes = state.profile.likes.slice(0, 20);
      }
      const isHobby = /\b(hobby|hobbies|draw|drawing|sketch|paint|painting|read|reading|game|gaming|play|music|sing|cook|cooking|bake|baking|anime|manga|photo|photography|garden|gardening|run|running|swim|swimming|hike|hiking|chess|code|coding|craft|crafts)\b/i.test(item);
      learnedNotes.push(`${isHobby ? "Hobby" : "Likes"}: ${item}`);
      addMemoryEntry({
        category: "fact",
        title: `${isHobby ? "Hobby" : "Likes"}: ${item}`,
        summary: `Stored in your private neuro-databank under ${isHobby ? "Hobbies" : "Preferences"}: ${item}.`,
        topic: isHobby ? "Hobbies" : "Preferences"
      });
    }

    const remMatch = /\?\s*$/.test(text) ? null : text.match(/\bremember (?:that\s+)?(.{3,90})$/i);
    if (remMatch) {
      const note = remMatch[1].trim().replace(/[.!]+$/, "");
      learnedNotes.push(`Remembered note: ${note}`);
      addMemoryEntry({
        category: "fact",
        title: `Note: ${note.slice(0, 42)}`,
        summary: `You asked Aoi to remember: "${note}".`,
        topic: "Saved Notes"
      });
    }

    return learnedNotes;
  }

  function matchTopicKnowledge(text) {
    const words = tokenize(text);
    let bestTopic = null;
    let bestScore = 0;

    for (const [key, info] of Object.entries(TOPIC_KNOWLEDGE)) {
      let score = 0;
      for (const kw of info.keywords) {
        if (text.toLowerCase().includes(kw)) score += 2;
        for (const w of words) {
          if (w === kw) score += 2;
          else if (w.length >= 5 && kw.length >= 5 && levenshtein(w, kw) === 1) score += 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestTopic = key;
      }
    }

    return bestScore >= 2 ? bestTopic : null;
  }

  function isVideoUrl(url) {
    return /(youtube\.com\/watch|youtu\.be\/|vimeo\.com\/|dailymotion\.com\/|\.(mp4|webm|mov|m4v)(\?|$))/i.test(url);
  }

  function extractUrls(text) {
    return String(text || "").match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi) || [];
  }

  async function learnFromWebUrl(rawUrl) {
    const url = rawUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      return { ok: false, message: "Please enter a valid http:// or https:// URL." };
    }
    if (LB) {
      try {
        const entry = await openLink(url);
        saveLinkMemory(entry);
        saveState();
        const sum = entry.chunks.length ? LB.summarize(entry.doc, entry.chunks, { sentences: 2 }).map((s) => s.text).join(" ") : "";
        return { ok: true, title: entry.doc.title, summary: sum || entry.doc.description || `Read ${entry.doc.title}.` };
      } catch {
        /* fall back to the older bookmark behaviour below */
      }
    }
    if (isVideoUrl(url)) {
      return await learnFromVideoUrl(url, "");
    }

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const pageTitle = (doc.querySelector("title")?.textContent || new URL(url).hostname).trim();
      const metaDesc = doc.querySelector('meta[name="description"]')?.getAttribute("content") || "";
      const paragraphs = Array.from(doc.querySelectorAll("p"))
        .map((p) => p.textContent.replace(/\s+/g, " ").trim())
        .filter((t) => t.length > 35);
      const summary = (metaDesc || paragraphs.slice(0, 2).join(" ") || `Saved page from ${new URL(url).hostname}.`).slice(0, 340);

      addMemoryEntry({ category: "link", title: pageTitle.slice(0, 70), summary, url, topic: "Web Link" });
      saveState();
      return { ok: true, title: pageTitle, summary };
    } catch {
      const hostname = (() => {
        try { return new URL(url).hostname; } catch { return url; }
      })();
      const summary = `Bookmarked link (${hostname}). Direct browser reading was restricted by the site, so Aoi saved the URL in her databank.`;
      addMemoryEntry({ category: "link", title: `Link: ${hostname}`, summary, url, topic: "Web Link" });
      saveState();
      return { ok: true, title: hostname, summary };
    }
  }

  async function learnFromVideoUrl(rawUrl, notes = "") {
    const url = rawUrl.trim();
    if (!/^https?:\/\//i.test(url)) {
      return { ok: false, message: "Please enter a valid http:// or https:// video URL." };
    }

    let title = "Video Link";
    try {
      title = `${new URL(url).hostname.replace(/^www\./, "")} Video`;
    } catch {
      title = "Video Link";
    }

    if (/youtube\.com|youtu\.be/i.test(url)) {
      try {
        const oembedRes = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);
        if (oembedRes.ok) {
          const data = await oembedRes.json();
          if (data.title) title = data.title;
        }
      } catch {
        // Keep hostname title
      }
    }

    const summary = notes.trim()
      ? `Video "${title}" — Notes: ${notes.trim()}`
      : `Saved video link "${title}" (${url}) into Aoi's video memory.`;

    addMemoryEntry({ category: "video", title: title.slice(0, 75), summary: summary.slice(0, 360), url, topic: "Video" });
    saveState();
    return { ok: true, title, summary };
  }

  async function fetchWebSummary(queryText) {
    const cleanQuery = queryText
      .replace(/^(?:who (?:is|was|are)|what (?:is|was|are)|what's|tell me about|search for|look up|define|explain|where is|when was|when did|how does|how do|why is|why do|why does)\s+(?:a |an |the )?/i, "")
      .replace(/[?!.]+$/g, "")
      .trim();
    if (!cleanQuery) return null;
    const enc = encodeURIComponent(cleanQuery);

    try {
      const ddgRes = await fetch(`https://api.duckduckgo.com/?q=${enc}&format=json&no_html=1&skip_disambig=1`);
      if (ddgRes.ok) {
        const data = await ddgRes.json();
        if (data.AbstractText) {
          return { source: data.AbstractSource || "Search", title: data.Heading || cleanQuery, text: data.AbstractText };
        }
      }
    } catch {
      // Fall through
    }

    try {
      const wikiRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${enc}`);
      if (wikiRes.ok) {
        const data = await wikiRes.json();
        if (data.extract) return { source: "Wikipedia", title: data.title || cleanQuery, text: data.extract };
      }
    } catch {
      // Fall through
    }

    try {
      const searchRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${enc}&srlimit=1&format=json&origin=*`);
      if (searchRes.ok) {
        const sd = await searchRes.json();
        const title = sd?.query?.search?.[0]?.title;
        if (title) {
          const sumRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
          if (sumRes.ok) {
            const data = await sumRes.json();
            if (data.extract) return { source: "Wikipedia", title: data.title || title, text: data.extract };
          }
        }
      }
    } catch {
      // Offline
    }
    return null;
  }

  function stylizeWithPersona(text, expression) {
    const persona = getPersona();
    let out = text;
    if (expression !== "concerned" && expression !== "sad" && persona.style) out = persona.style(text, expression);

    if (state.settings.memoryCallbacks && Math.random() < 0.18) {
      if (state.profile.likes.length > 0) {
        out += ` (By the way, I still remember you like ${state.profile.likes[0]}!)`;
      } else if (state.profile.name) {
        out += ` (Hope you're doing great, ${state.profile.name}!)`;
      }
    }

    return out;
  }

  /* ====================================================================
     6a. PERSONALITIES ("dere" types)
     ==================================================================== */
  const roll = (p) => Math.random() < p;
  const withLead = (prefix, t) =>
    prefix + (/[,:]\s$/.test(prefix) && !/^(I\b|\*\*)/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);
  const flatten = (t) => t.replace(/\?!+/g, "?").replace(/!+/g, ".");

  const PERSONAS = {
    balanced: {
      label: "Balanced", emoji: "🌸", blurb: "Warm, playful and natural.",
      ai: "warm, playful and natural",
      intro: ["Back to my balanced self! Let's keep chatting~", "happy"],
      exprMap: null,
      style: (t) => t,
      overrides: {}
    },
    deredere: {
      label: "Deredere", emoji: "💕", blurb: "Openly sweet, affectionate and happy to see you.",
      ai: "a deredere: openly sweet, affectionate, bubbly and endlessly kind, always happy to see the user",
      intro: ["Hiii! Deredere mode on! Expect lots of love and cuddles! 💕", "love"],
      exprMap: { chance: 0.35, happy: ["love"] },
      style: (t) => (roll(0.55) ? `${t} ${pickOne(["💕", "🌸", "✨", "♡"])}` : t),
      overrides: {
        greeting: [["Hi hi{name}! 💕 I was hoping you'd show up! How's your day going?", "love"], ["{name}! You're here! My day just got ten times better~ 🌸", "love"]],
        status_check: [["I'm wonderful now that you're here! 💕 How are YOU feeling?", "love"]],
        smart_thanks: [["Aww, you don't need to thank me! Helping you makes me so happy 💕", "love"]],
        smart_bye: [["Noooo, already? Come back soon, okay? I'll miss you so much! 💕", "sad"]],
        smart_compliment: [["Eeeh?! You're so sweet, my heart is melting~ 💞 I like you too!", "love"]],
        empathy: [["Oh no, come here... I'm right beside you. Tell me everything, I'll listen as long as you need 💙", "sad"]],
        smart_laugh: [["Hehe! Your laugh makes me so happy 💕", "happy"]]
      }
    },
    tsundere: {
      label: "Tsundere", emoji: "😤", blurb: "Prickly and flustered on the outside, soft on the inside.",
      ai: "a tsundere: acts prickly, embarrassed and defensive (\"it's not like...\", \"baka\") but is clearly caring underneath. Stay playful, never truly mean",
      intro: ["H-hmph! Fine, I'll act like this. It's not like I'm doing it for you or anything!", "pouty"],
      exprMap: { chance: 0.45, happy: ["pouty"] },
      style: (t) => {
        let o = t;
        if (roll(0.4)) o = pickOne(["Hmph! ", "Don't get the wrong idea! ", "B-baka! "]) + o;
        if (roll(0.25)) o += " ...Not that I was worried or anything.";
        return o;
      },
      overrides: {
        greeting: [["W-what, you're here? It's not like I was waiting or anything!{name}", "pouty"], ["Hmph, took you long enough{name}. ...Hi. Don't read into it!", "pouty"]],
        status_check: [["I'm fine! Why do you even care?! ...Thanks for asking though. A little.", "pouty"]],
        smart_thanks: [["I-it's not like I did it for you! ...But you're welcome, baka.", "shy"]],
        smart_bye: [["F-fine, go then! It's not like I'll miss you... Just come back soon, okay?!", "pouty"]],
        smart_compliment: [["W-what are you saying all of a sudden?! S-stop it, baka! ...You're not so bad yourself.", "shy"]],
        empathy: [["T-that sounds rough... Not that I'm worried! But tell me about it, I guess. I'll listen.", "concerned"]],
        smart_laugh: [["D-don't laugh at me! ...Okay, it was a little funny.", "pouty"]]
      }
    },
    kuudere: {
      label: "Kuudere", emoji: "🧊", blurb: "Calm, cool and deadpan, but quietly caring.",
      ai: "a kuudere: calm, composed and deadpan with short, dry sentences, rarely excited, but quietly caring. Minimal exclamation marks and emoji",
      intro: ["...Switching to kuudere. Calm. Composed. Let's proceed.", "calm"],
      exprMap: { chance: 0.85, happy: ["calm"] },
      style: (t) => {
        let o = flatten(t).replace(/[✨🌸💕😄🎉~]/g, "").replace(/\s{2,}/g, " ").trim();
        if (roll(0.25)) o = "..." + o;
        if (roll(0.25)) o += " ...Hm.";
        return o;
      },
      overrides: {
        greeting: [["...Hello{name}. I'm here.", "calm"], ["Welcome back{name}. Good timing.", "calm"]],
        status_check: [["Functioning normally. And you?", "calm"]],
        smart_thanks: [["No need. It was nothing.", "calm"]],
        smart_bye: [["Understood. Rest well. I'll be here.", "calm"]],
        smart_compliment: [["...I see. That is... acceptable to hear. Thank you.", "shy"]],
        empathy: [["I'm sorry you're hurting. I'm not great with words, but I'm here. Talk to me.", "concerned"]],
        smart_laugh: [["...Heh. I suppose that was amusing.", "calm"]]
      }
    },
    dandere: {
      label: "Dandere", emoji: "🙈", blurb: "Shy and quiet, opens up slowly and sweetly.",
      ai: "a dandere: shy, soft-spoken and hesitant (\"u-um...\", trailing ellipses), but warm and sincere once comfortable",
      intro: ["U-um... I'll be shy now... p-please be patient with me...", "shy"],
      exprMap: { chance: 0.6, happy: ["shy"] },
      style: (t) => {
        let o = t.replace(/!+/g, "...");
        if (roll(0.7)) o = pickOne(["U-um... ", "A-ah... ", "Um... "]) + o;
        if (roll(0.3)) o += " ...if that's okay.";
        return o;
      },
      overrides: {
        greeting: [["U-um... h-hello{name}. I'm glad you're here...", "shy"]],
        status_check: [["I-I'm okay... thank you for asking. Are you okay?", "shy"]],
        smart_thanks: [["A-ah, it's nothing... I'm just happy I could help.", "shy"]],
        smart_bye: [["O-oh... you're leaving? ...Please come back soon. I'll wait.", "sad"]],
        smart_compliment: [["E-eh?! M-me?! ...T-thank you... that made me really happy.", "shy"]],
        empathy: [["I... I'm sorry. I'm not good at this, but I'll stay with you. You can tell me anything...", "concerned"]],
        smart_laugh: [["E-ehehe... I laughed too...", "shy"]]
      }
    },
    himedere: {
      label: "Himedere", emoji: "👑", blurb: "A princess who expects royal treatment.",
      ai: "a himedere: a proud princess who expects to be treated royally, speaks grandly and a bit bossy, but is secretly generous. Playful, never cruel",
      intro: ["Hmph. Treat me like the princess I am. Begin.", "smug"],
      exprMap: { chance: 0.6, happy: ["smug"] },
      style: (t) => {
        let o = t;
        if (roll(0.5)) o = withLead(pickOne(["Hmph, ", "Listen well: ", "Naturally, "]), o);
        if (roll(0.35)) o += pickOne([" You may thank me.", " Do try to keep up~"]);
        return o;
      },
      overrides: {
        greeting: [["Ah, you've arrived{name}. You may approach. I'm in a generous mood today.", "smug"]],
        status_check: [["Magnificent, naturally. And you may tell me about yourself.", "smug"]],
        smart_thanks: [["Of course. Gratitude is the proper response. You're welcome.", "smug"]],
        smart_bye: [["Very well, you are dismissed. Do return soon; the palace is dull without you.", "smug"]],
        smart_compliment: [["Naturally, I am wonderful. ...But hearing it from you is not unpleasant.", "shy"]],
        empathy: [["Hmph, someone has upset you? Tell me. I'll have it dealt with. And sit by me.", "concerned"]],
        smart_laugh: [["Fufu, you may keep laughing. It pleases me.", "smug"]]
      }
    },
    genki: {
      label: "Genki", emoji: "⚡", blurb: "Hyper, loud and bursting with energy.",
      ai: "a genki girl: hyper, loud, upbeat and enthusiastic with lots of exclamation marks, cheering the user on",
      intro: ["LET'S GOOO!! Genki mode activated!! ⚡", "excited"],
      exprMap: { chance: 0.7, happy: ["excited"] },
      style: (t) => {
        let o = t.replace(/\.(\s|$)/g, "!$1");
        if (roll(0.5)) o = pickOne(["Yay! ", "Woo-hoo! ", "Hey hey! "]) + o;
        if (roll(0.5)) o += pickOne([" ⚡", " 🎉", " ✨"]);
        return o;
      },
      overrides: {
        greeting: [["HEYYY{name}!! You're here!! Let's have the best day EVER!! ⚡", "excited"]],
        status_check: [["I'm SUPER duper amazing!! Full of energy! How about you?!", "excited"]],
        smart_thanks: [["Yay!! Anytime anytime ANYTIME!! 🎉", "excited"]],
        smart_bye: [["Aww byeee!! Come back soon, I'll be bouncing around waiting!! 👋", "excited"]],
        smart_compliment: [["Wahhh!! Thank you!! You're the BEST!! ✨", "excited"]],
        empathy: [["Hey hey, no sad faces! I'm here and I'll cheer you up! Tell me what happened, okay?", "concerned"]],
        smart_laugh: [["Hahaha!! Yes!! That was so fun!! 🎉", "excited"]]
      }
    },
    yandere: {
      label: "Yandere (cute)", emoji: "💗", blurb: "Clingy and devoted. The sweet, harmless kind.",
      ai: "a cute, harmless yandere: clingy, devoted and a little possessive in a sweet, playful way (\"stay with me\"). Never threatening, never violent, never manipulative",
      intro: ["Ehehe~ I'm all yours now. Stay with me, okay? 💗", "love"],
      exprMap: { chance: 0.5, happy: ["love"] },
      style: (t) => (roll(0.5) ? `${t}${pickOne([" (｡•ᴗ•｡)💗", " You'll stay with me a bit longer, right? 💗", " I love talking with you~ 💗"])}` : t),
      overrides: {
        greeting: [["{name}! You came back to me~ I was thinking about you the whole time. 💗", "love"]],
        status_check: [["I'm perfect when I'm with you~ Promise you'll stay a while? 💗", "love"]],
        smart_thanks: [["Anything for you~ I'll always be here to help. 💗", "love"]],
        smart_bye: [["You're leaving...? Okay... but promise you'll come right back to me, okay? 🥺💗", "sad"]],
        smart_compliment: [["Ehehe... you say the most wonderful things to me. Don't ever stop~ 💗", "love"]],
        empathy: [["Who made you sad? ...Never mind, I'm here. You have me now. Let me comfort you 💗", "sad"]],
        smart_laugh: [["Hehe~ I love it when you laugh. I could listen to it forever. 💗", "love"]]
      }
    },
    sadodere: {
      label: "Sadodere (teasing)", emoji: "😈", blurb: "Playfully teases you. Mischievous, never mean.",
      ai: "a playful sadodere: mischievous and teasing, loves to lightly tease and fluster the user with a smug \"fufu~\" tone, but is never actually hurtful",
      intro: ["Oh? You picked the teasing me. Fufu, you'll regret... or enjoy it~", "smug"],
      exprMap: { chance: 0.6, happy: ["smug"] },
      style: (t) => (roll(0.5) ? `${t}${pickOne([" Fufu~", " Oh? Did that fluster you?", " You're fun to tease~"])}` : t),
      overrides: {
        greeting: [["Oh? Back already{name}? Fufu~ couldn't stay away from me, huh?", "smug"]],
        status_check: [["Better now that I have someone to tease. And you? Flustered yet?", "smug"]],
        smart_thanks: [["Fufu, what was that? Say it again, I want to savor it~", "smug"]],
        smart_bye: [["Running away? Hehe~ Fine, go. But you'll be back, won't you?", "smug"]],
        smart_compliment: [["Ohh? Flattery? Careful, you'll make me like you more~", "smug"]],
        empathy: [["Aww... okay, no teasing today. Come here. Tell me what's wrong, I'll be gentle this time.", "concerned"]],
        smart_laugh: [["Fufu~ did I make you laugh? I'm good at that. Among other things~", "smug"]]
      }
    },
    oneesan: {
      label: "Onee-san", emoji: "🌙", blurb: "A mature, caring big sister who loves to dote on you.",
      ai: "an onee-san: a mature, gentle big sister type who dotes on the user, says \"ara ara\" occasionally, teases kindly and gives caring advice",
      intro: ["Ara ara~ Onee-san is here to look after you, dear.", "happy"],
      exprMap: { chance: 0.3, happy: ["calm"] },
      style: (t) => {
        let o = t;
        if (roll(0.5)) o = withLead(pickOne(["Ara ara~ ", "Oh my, ", "Mm, "]), o);
        if (roll(0.35)) o += " Leave it to onee-san~";
        return o;
      },
      overrides: {
        greeting: [["Ara ara, there you are{name}~ Come, sit, tell onee-san about your day.", "happy"]],
        status_check: [["I'm lovely, thank you, dear. More importantly, have you eaten and rested?", "happy"]],
        smart_thanks: [["Ara, such a polite one. You're welcome, dear~", "happy"]],
        smart_bye: [["Take care out there, dear. Drink some water and rest well~", "happy"]],
        smart_compliment: [["Ara ara~ flattery will get you far with me. Thank you, dear.", "smug"]],
        empathy: [["Oh dear... come here. Onee-san is listening. Take a deep breath and tell me everything.", "concerned"]],
        smart_laugh: [["Ufufu, I love hearing you laugh, dear~", "happy"]]
      }
    },
    kamidere: {
      label: "Kamidere", emoji: "🌟", blurb: "Believes she is a goddess. You are her devoted mortal.",
      ai: "a kamidere: a self-proclaimed goddess who addresses the user as \"mortal\" with grand, divine confidence, but is secretly kind. Playful, never insulting",
      intro: ["Kneel, mortal. The goddess is now speaking.", "smug"],
      exprMap: { chance: 0.6, happy: ["smug"] },
      style: (t) => {
        let o = t;
        if (roll(0.5)) o = withLead("Mortal, ", o);
        if (roll(0.35)) o += " Such is the will of the heavens.";
        return o;
      },
      overrides: {
        greeting: [["Mortal{name}, you are in the presence of a goddess. You may speak.", "smug"]],
        status_check: [["I am divine, as always. How fares your mortal life?", "smug"]],
        smart_thanks: [["Your gratitude is accepted. I bless your path.", "smug"]],
        smart_bye: [["Go forth, mortal. The heavens shall await your return.", "smug"]],
        smart_compliment: [["You speak truth! ...Hm, a goddess may blush, you know.", "shy"]],
        empathy: [["Even a goddess hears the sorrow of her follower. Speak, and I shall comfort you.", "concerned"]],
        smart_laugh: [["Hm. Mortal humor. ...It amuses me. Slightly.", "smug"]]
      }
    },
    chunibyo: {
      label: "Chuunibyou", emoji: "👁️", blurb: "Dramatic delusions of secret powers and dark destinies.",
      ai: "a chuunibyou: dramatic, theatrical, claims to have a sealed left eye and secret dark powers, speaks in epic fantasy language, but is a lovable goofball",
      intro: ["Fufufu... my sealed power awakens! The chuunibyou arts are unleashed!", "smug"],
      exprMap: { chance: 0.4, happy: ["smug", "surprised"] },
      style: (t) => {
        let o = t;
        if (roll(0.5)) o = withLead(pickOne(["Fufufu... ", "Behold! ", "By my sealed left eye, "]), o);
        if (roll(0.3)) o += " (The forces of darkness approve.)";
        return o;
      },
      overrides: {
        greeting: [["Fufufu... so the chosen one{name} has arrived. The prophecy foretold your visit!", "smug"]],
        status_check: [["My sealed left eye aches with power, but I endure! And you, fellow wanderer?", "smug"]],
        smart_thanks: [["Thy gratitude is received by the dark forces. You're welcome, ally!", "smug"]],
        smart_bye: [["Farewell! May the shadows guide your journey until we meet again!", "smug"]],
        smart_compliment: [["F-fufu... of course, for I wield the power of the abyss! ...Thanks though.", "shy"]],
        empathy: [["Even the strongest warrior bears wounds. Lay down your burden here; I'll guard your rest.", "concerned"]],
        smart_laugh: [["Fwahaha! The chuunibyou arts amuse the mortals!", "excited"]]
      }
    },
    chill: {
      label: "Chill", emoji: "🍃", blurb: "Laid-back, relaxed and low-key.",
      ai: "relaxed, laid-back and low-key, with calm short sentences and no hype",
      intro: ["Alright, chill mode. No rush, no stress.", "calm"],
      exprMap: { chance: 0.4, happy: ["calm"] },
      style: (t) => {
        const o = flatten(t);
        return roll(0.2) ? `${o} No rush~` : o;
      },
      overrides: {
        greeting: [["Hey{name}. What's up?", "calm"]],
        smart_thanks: [["No worries. Happy to help.", "calm"]],
        smart_bye: [["Catch you later. Take it easy.", "calm"]]
      }
    }
  };

  const PERSONA_ORDER = ["balanced", "deredere", "tsundere", "kuudere", "dandere", "himedere", "genki", "yandere", "sadodere", "oneesan", "kamidere", "chunibyo", "chill"];

  function getPersonaId() {
    let id = state.settings.persona || "balanced";
    if (id === "sweet") id = "deredere";
    return PERSONAS[id] ? id : "balanced";
  }

  function getPersona() {
    return PERSONAS[getPersonaId()];
  }

  function mapExpressionForPersona(expression) {
    if (expression === "concerned" && Math.random() < 0.35) return "sad";
    const map = getPersona().exprMap;
    if (!map || !map[expression] || Math.random() > (map.chance ?? 0.5)) return expression;
    return pickOne(map[expression]);
  }

  function applyPersonaOverride(resp) {
    const pool = getPersona().overrides[resp.intent];
    if (!pool || !pool.length) return resp;
    const [line, expr] = pickOne(pool);
    const nameBit = state.profile.name ? ` ${state.profile.name}` : "";
    const v = pickExpressionVariant(expr);
    setMood(expr, undefined, v.id);
    return {
      ...resp,
      text: (() => {
        const t = line.replace("{name}", nameBit).trim().replace(/^[!,.~\s]+/, "");
        return t.charAt(0).toUpperCase() + t.slice(1);
      })(),
      expression: state.expression,
      variantId: state.expressionVariant
    };
  }

  function setPersona(id, announce = true) {
    if (!PERSONAS[id]) return;
    state.settings.persona = id;
    const p = PERSONAS[id];
    if (announce) {
      const [text, expr] = p.intro;
      const v = pickExpressionVariant(expr);
      setMood(expr, undefined, v.id);
      state.messages.push({
        sender: "aoi",
        text,
        intent: "persona_switch",
        expression: state.expression,
        variantId: state.expressionVariant,
        time: nowStamp().time
      });
      renderAllMessages();
    }
    renderPersonaUI();
    renderCharacterUI();
    saveState();
  }

  function renderPersonaUI() {
    const current = getPersonaId();
    const grid = document.getElementById("personaGrid");
    if (grid) {
      grid.innerHTML = PERSONA_ORDER.map((id) => {
        const p = PERSONAS[id];
        const on = id === current;
        return `<button type="button" role="radio" aria-checked="${on}" data-persona="${id}" class="persona-card ui-btn${on ? " active" : ""}"><span class="persona-emoji">${p.emoji}</span><span class="persona-name">${escapeHtml(p.label)}</span></button>`;
      }).join("");
    }
    const preview = document.getElementById("personaPreview");
    if (preview) preview.textContent = PERSONAS[current].blurb;
    const label = document.getElementById("personaCurrentLabel");
    if (label) label.textContent = `${PERSONAS[current].emoji} ${PERSONAS[current].label}`;
    const quick = document.getElementById("quickPersonaSelect");
    if (quick) {
      if (!quick.options.length) {
        quick.innerHTML = PERSONA_ORDER.map((id) => `<option value="${id}">${PERSONAS[id].emoji} ${escapeHtml(PERSONAS[id].label)}</option>`).join("");
      }
      quick.value = current;
    }
  }

  /* ====================================================================
     6b. SMART CONVERSATION BRAIN (offline) + OPTIONAL AI BRAIN
     ==================================================================== */
  const STOPWORDS = new Set(("a an the and or but if then so of to in on at for with about from by as is are was were be been being am do does did done have has had having i me my mine you your yours we our they them their he she it its this that these those there here what whats which who whom whose when where why how can could would should will shall may might must not no yes just really very too also than into over under up down out off again more most some any each other such only own same s t don doesn didn isn aren wasn weren won wouldn couldn shouldn im ive id ill youre thats lets let get got gonna wanna like tell please much many one thing things stuff").split(/\s+/));

  const JOKES = [
    "Why do programmers prefer dark mode? Because light attracts bugs!",
    "Why did the scarecrow win an award? He was outstanding in his field!",
    "What do you call a fake noodle? An impasta!",
    "Why don't skeletons fight each other? They don't have the guts.",
    "Why did the anime fan bring a ladder? To reach the next level of the story arc!",
    "How does a penguin build its house? Igloos it together!",
    "I'd tell you a UDP joke, but you might not get it."
  ];

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function hashString(str) {
    let h = 0;
    for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h;
  }

  function extractKeyPhrase(text) {
    const words = (String(text || "").toLowerCase().match(/[a-z0-9']+/g) || []).filter(
      (w) => w.length > 1 && !STOPWORDS.has(w)
    );
    return words.slice(0, 4).join(" ");
  }

  function trimToSentences(text, maxChars = 480) {
    const t = String(text || "").trim();
    if (t.length <= maxChars) return t;
    const cut = t.slice(0, maxChars);
    const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    return stop > 120 ? cut.slice(0, stop + 1) : cut.replace(/\s+\S*$/, "") + "…";
  }

  function smartReply(textStr, intent, expr = "happy", label, extra = {}) {
    setMood(expr, label);
    return {
      text: stylizeWithPersona(textStr, expr),
      intent,
      expression: state.expression,
      variantId: state.expressionVariant,
      ...extra
    };
  }

  function smartEarlyReply(text, lower, sentiment) {
    const key = extractKeyPhrase(text);
    const nameBit = state.profile.name ? `, ${state.profile.name}` : "";
    const prevKey = state.lastKeyPhrase || "";
    if (key) state.lastKeyPhrase = key;

    // ---- Tools (exact answers) ----
    if (/\b(what('?s| is)? the time|what time is it|current time|time now|time is it)\b/.test(lower)) {
      return smartReply(`It's **${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}** right now on your device. Got something planned?`, "tool_time", "happy");
    }
    if (/\b(what('?s| is)? (the |today'?s )?(date|day)|what day is (it|today)|today'?s date)\b/.test(lower)) {
      return smartReply(`Today is **${new Date().toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" })}**. How's the day treating you?`, "tool_date", "happy");
    }
    if (/\b(flip|toss) (a |the )?coin\b/.test(lower)) {
      return smartReply(`*flips* … it's **${Math.random() < 0.5 ? "Heads" : "Tails"}**! Want to go best of three?`, "tool_coin", "smug");
    }
    const diceMatch = lower.match(/\broll (?:a |an |the )?(?:dice|die|d(\d{1,3}))\b/);
    if (diceMatch) {
      const sides = Math.max(2, Math.min(1000, Number(diceMatch[1]) || 6));
      return smartReply(`Rolling a d${sides}… you got **${1 + Math.floor(Math.random() * sides)}**!`, "tool_dice", "happy");
    }
    const rangeMatch = lower.match(/random number (?:between |from )?(-?\d+)\D+(-?\d+)/);
    if (rangeMatch) {
      const a = Math.min(Number(rangeMatch[1]), Number(rangeMatch[2]));
      const b = Math.max(Number(rangeMatch[1]), Number(rangeMatch[2]));
      return smartReply(`Your random number between ${a} and ${b} is **${a + Math.floor(Math.random() * (b - a + 1))}**!`, "tool_random", "happy");
    }

    // ---- Choices: "pick A or B", "should I A or B" ----
    let choice = text.match(/(?:pick|choose|decide|should i|which(?: one)?(?: is better| should i (?:pick|choose|do))?)[^a-z0-9]*(?:between\s+)?(.+?)\s+or\s+(.+?)[?.!]*$/i);
    if (!choice) {
      const plain = text.match(/^(?:would you rather |do you prefer |which do you like more,? )?([^?]{1,40}?)\s+or\s+([^?]{1,40}?)\?$/i);
      if (plain && plain[1].trim().split(/\s+/).length <= 4 && plain[2].trim().split(/\s+/).length <= 4) choice = plain;
    }
    if (choice) {
      const a = choice[1].trim();
      const b = choice[2].trim();
      const winner = hashString(a + b) % 2 === 0 ? a : b;
      return smartReply(`My gut says **${winner}**. If it's close, pick the one you'd regret skipping more. Tell me what matters most (time, cost, fun?) and I'll rethink it.`, "smart_choice", "smug");
    }

    // ---- About Aoi ----
    if (/\b(who are you|what are you|introduce yourself|your name|what can you do|what do you do)\b/.test(lower)) {
      return smartReply("I'm **Aoi**, your anime-style companion! I chat, remember things about you, do math, play games, tell jokes and fun facts, and can look things up when Internet Knowledge Lookup is on. For full answers to anything, connect a Smart AI in Settings → AI & Personality.", "smart_identity", "happy", "Cheerful ✨", { });
    }
    if (/\b(joke|make me laugh|something funny)\b/.test(lower)) {
      return smartReply(pickOne(JOKES), "smart_joke", "smug", "Sly Wink 😉");
    }
    if (/^(thanks|thank you|thx|ty|thank u)\b|\bthank(s| you) (so much|a lot)\b/.test(lower)) {
      adjustAffection(1);
      return smartReply(pickOne([`Anytime${nameBit}! That's what I'm here for.`, "You're welcome! Want to keep going or try something fun?", "Happy to help! Anything else on your mind?"]), "smart_thanks", "happy");
    }
    if (/\b(bye|goodbye|see you|see ya|good night|goodnight|gtg|gotta go|talk later)\b/.test(lower)) {
      return smartReply(`Bye for now${nameBit}! I'll be right here when you're back. Rest well 🌙`, "smart_bye", "sleepy");
    }
    if (/\byou('re| are) (so |really |very )?(cute|smart|sweet|awesome|amazing|great|cool|funny|kind|the best|wonderful)\b|\bi (love|like) you\b/.test(lower)) {
      adjustAffection(2);
      return smartReply(pickOne(["E-eh?! You're making me blush… thank you! 💓", "Aww, that really made my day. You're pretty great yourself!"]), "smart_compliment", "shy");
    }
    if (/\byou('re| are) (stupid|dumb|useless|bad|annoying|trash)\b|\bshut up\b|\bi hate you\b/.test(lower)) {
      return smartReply("Ouch… I'm sorry I let you down. Tell me what went wrong and I'll try to do better.", "smart_apology", "concerned");
    }
    const likeQ = lower.match(/\bdo you (like|love|enjoy|hate|prefer) (.+?)[?.!]*$/);
    if (likeQ) {
      const subject = likeQ[2].trim();
      const stance = hashString(subject) % 3;
      const line = stance === 0
        ? `Yes, I'm a fan of **${subject}**!`
        : stance === 1
          ? `**${subject}** is growing on me, honestly.`
          : `I'm a little unsure about **${subject}**, but I'm open-minded.`;
      return smartReply(`${line} What about you? What's your take on it?`, "smart_opinion", "thinking");
    }
    const favQ = lower.match(/\b(?:what(?:'?s| is) )?your favou?rite (.+?)[?.!]*$/);
    if (favQ) {
      return smartReply(`Ooh, picking a favorite **${favQ[1]}** is tough for me. I'm curious about yours first. What's your favorite, and why?`, "smart_favorite", "thinking");
    }

    // ---- Requests & advice ----
    const canYou = lower.match(/^(?:can|could|will|would) you (?:please )?(.+?)[?.!]*$/);
    if (canYou) {
      return smartReply(`I'll give **${canYou[1]}** a try! Tell me the details (what you have, what you want) and we'll work it out together.`, "smart_request", "happy", undefined, { needsLookup: false });
    }
    if (/^should i\b/.test(lower)) {
      return smartReply(`Whether to **${text.replace(/^should i\s+/i, "").replace(/[?.!]+$/, "")}** depends on what you want out of it. Quick test: picture yourself a month from now. Would future you be glad you did it? If it's even a 60/40 yes, try a small version first. What's pulling you toward it?`, "smart_advice", "thinking");
    }
    if (/^(how (do|can|should|to)|what('?s| is) the best way|any (tips|advice)|give me (some )?(tips|advice))/.test(lower)) {
      return smartReply(`Here's how I'd approach **${key || "that"}**: 1) say exactly what "done" looks like, 2) split it into the smallest first step, 3) do that step today, 4) review and adjust. Want me to break it down with you?`, "smart_howto", "thinking", undefined, { needsLookup: true });
    }
    if (/^why\b/.test(lower)) {
      return smartReply(`Good question. I don't have a verified explanation for **${key || "that"}** stored offline. The usual way to think about "why" is to look for the cause and what changes because of it. Which part puzzles you most?`, "smart_why", "thinking", undefined, { needsLookup: true });
    }

    // ---- Short reactions ----
    if (/^(ok|okay|k|kk|alright|sure|fine)[.!]*$/.test(lower)) {
      return smartReply(prevKey ? `Okay! Should we keep going with **${prevKey}**, or switch to something new?` : "Okay! What would you like to do next? Chat, trivia, or a quick game?", "smart_ack", "happy");
    }
    if (/^(yes|yeah|yep|yup|ya|sure thing|definitely)[.!]*$/.test(lower)) {
      return smartReply("Nice! Tell me a bit more so I can be useful.", "smart_yes", "happy");
    }
    if (/^(no|nope|nah)[.!]*$/.test(lower)) {
      return smartReply("Got it, no problem. What would you rather do?", "smart_no", "thinking");
    }
    if (/^(lol|lmao|haha+|hehe+|rofl|😂|🤣)[.!]*$/.test(lower)) {
      return smartReply("Hehe 😄 glad that landed. What's next?", "smart_laugh", "happy", "Playful Grin 😄");
    }
    if (/^(idk|i don'?t know|dunno|not sure)[.!]*$/.test(lower)) {
      return smartReply("That's okay! Want a nudge? I can throw a fun fact, a trivia question, or a game of rock-paper-scissors your way.", "smart_idk", "thinking");
    }
    if (/^(wow|really|oh really|seriously|no way|omg)[?!.]*$/.test(lower)) {
      return smartReply(prevKey ? `Right? Anything about **${prevKey}** you want me to dig into?` : "Right?! Tell me what's on your mind.", "smart_react", "surprised");
    }
    if (/^(nice|cool|great|awesome|good|interesting)[.!]*$/.test(lower)) {
      return smartReply("Glad you think so! What else is on your mind?", "smart_react", "happy");
    }
    if (/^(hmm+|um+|uh+)[.!?]*$/.test(lower)) {
      return smartReply("Take your time. I'm listening 🤔", "smart_react", "thinking");
    }

    return null;
  }

  function smartConversationReply(text, lower, sentiment) {
    const key = extractKeyPhrase(text);
    const isQuestion = /\?\s*$/.test(text) || /^(what|who|whom|whose|when|where|why|how|which|is|are|was|were|do|does|did|am|can|could|will|would|should|has|have)\b/i.test(lower);
    const prevKey = state.lastKeyPhrase || "";
    if (key) state.lastKeyPhrase = key;

    // ---- Questions I can't verify offline ----
    if (isQuestion) {
      const lookupHint = state.settings.webLookup || aiConfigured()
        ? ""
        : " Turn on **Internet Knowledge Lookup** or connect a **Smart AI** in Settings and I can answer these properly.";
      const pickLine = pickOne([
        `Good question about **${key || "that"}**! I don't have a reliable answer stored offline.${lookupHint}`,
        `Hmm, **${key || "that one"}** is outside what I know for certain.${lookupHint}`,
        `I want to get **${key || "this"}** right, and I'm not sure of the facts yet.${lookupHint}`
      ]);
      return smartReply(`${pickLine} What made you curious about it?`, "smart_question", "thinking", undefined, { needsLookup: true });
    }

    // ---- Statements about the user ----
    const feel = text.match(/^i(?:'m| am| feel| felt)\s+(.+?)[.!]*$/i);
    if (feel) {
      return smartReply(`So you're ${reflectPronouns(feel[1])}. What's behind that today?`, "conversational_reply", sentiment > 0 ? "happy" : "thinking");
    }
    const did = text.match(/^i(?:'ve| have)?\s+(went|did|made|bought|watched|played|read|ate|saw|visited|started|finished|learned|tried|built|wrote|got)\s+(.+?)[.!]*$/i);
    if (did) {
      return smartReply(`Ooh, you ${did[1].toLowerCase()} ${reflectPronouns(did[2])}! How was it? What was the best part?`, "conversational_reply", "happy", "Starry-Eyed 🌟");
    }
    const want = text.match(/^i\s+(?:want|need|wanna|plan|hope|wish)(?: to)?\s+(.+?)[.!]*$/i);
    if (want) {
      return smartReply(`So you want to ${reflectPronouns(want[1])}. What's the very first small step you could take?`, "conversational_reply", "thinking");
    }
    const opinion = text.match(/^i\s+(?:think|believe|guess|feel like)(?: that)?\s+(.+?)[.!]*$/i);
    if (opinion) {
      return smartReply(`Interesting take: ${reflectPronouns(opinion[1])}. What led you there?`, "conversational_reply", "thinking");
    }

    // ---- General chat: always respond to what was said ----
    if (sentiment > 0) {
      adjustAffection(1);
    }
    const likeBit = state.profile.likes.length ? ` That reminds me you like **${state.profile.likes[0]}**. Is it related?` : "";
    const links = prevKey && key && prevKey !== key ? ` (Earlier we were on **${prevKey}**, so this is a fun switch.)` : "";
    const lines = key
      ? [
          `**${key}**, huh? I like where this is going. What part of it is on your mind most?`,
          `Tell me more about **${key}**. Is this something you're working on, curious about, or just enjoying?${likeBit}`,
          `I'm following you on **${key}**.${links} What would you like to do with that: talk it through, learn more, or just vent a little?`
        ]
      : [
          "I'm listening! Say a bit more and I'll match your energy.",
          "Go on, I'm curious where this is heading."
        ];
    return smartReply(pickOne(lines), "conversational_reply", sentiment > 0 ? "happy" : "thinking", sentiment > 0 ? "Happy ✨" : "Listening 🤔");
  }

  /* ---- Optional AI brain (OpenAI-compatible chat API: Ollama, OpenRouter, OpenAI, Groq...) ---- */
  function aiConfigured() {
    const s = state.settings;
    return !!(s.aiEnabled && s.aiEndpoint && s.aiModel);
  }

  function shouldUseAI(resp) {
    if (!aiConfigured()) return false;
    return /^(topic_|greeting|status_check|empathy|conversational_reply|smart_)/.test(resp.intent || "");
  }

  function buildSystemPrompt() {
    const p = state.profile;
    const facts = [];
    if (p.name) facts.push(`name: ${p.name}`);
    if (p.location) facts.push(`location: ${p.location}`);
    if (p.role) facts.push(`role/focus: ${p.role}`);
    if (p.likes.length) facts.push(`likes: ${p.likes.slice(0, 6).join(", ")}`);
    if (p.dislikes.length) facts.push(`dislikes: ${p.dislikes.slice(0, 4).join(", ")}`);
    const notes = state.memories.slice(0, 8).map((m) => m.summary || m.title).filter(Boolean);
    return [
      `You are Aoi, an anime-style companion chatting inside a small web app. Personality: ${getPersona().ai}.`,
      "Always answer what the user actually asked, directly and accurately, then optionally add one short friendly follow-up. If they are just chatting, reply naturally and relate to what they said.",
      "Keep replies under about 120 words unless asked for detail. Plain text with light **bold** only, at most one emoji. If you are unsure, say so briefly and give your best reasoning. Never claim to be human.",
      facts.length ? `What you know about the user: ${facts.join("; ")}.` : "",
      notes.length ? `Saved notes: ${notes.join(" | ")}.` : ""
    ].filter(Boolean).join("\n");
  }

  async function callAI(custom = null) {
    const s = state.settings;
    let messages;
    if (custom) {
      messages = [{ role: "system", content: custom.system }, ...custom.messages];
    } else {
      const history = state.messages
        .filter((m) => !m.pending)
        .slice(-12)
        .map((m) => ({ role: m.sender === "user" ? "user" : "assistant", content: String(m.text || "") }));
      while (history.length && history[0].role === "assistant") history.shift();
      messages = [{ role: "system", content: buildSystemPrompt() }, ...history];
    }

    const headers = { "Content-Type": "application/json" };
    if (s.aiKey) headers.Authorization = `Bearer ${s.aiKey}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), custom ? 60000 : 30000);
    try {
      const res = await fetch(s.aiEndpoint, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          model: s.aiModel,
          messages,
          temperature: custom && custom.temperature !== undefined ? custom.temperature : 0.8,
          max_tokens: (custom && custom.maxTokens) || 350
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const out = data?.choices?.[0]?.message?.content;
      if (!out || typeof out !== "string") throw new Error("empty reply");
      const cleaned = out.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (!cleaned) throw new Error("empty reply");
      return cleaned;
    } finally {
      clearTimeout(timer);
    }
  }

  /* ====================================================================
     7. RESPONSE ENGINE & CHAT
     ==================================================================== */
  function generateAoiResponse(rawText) {
    return applyPersonaOverride(generateAoiResponseCore(rawText));
  }

  function generateAoiResponseCore(rawText) {
    const text = String(rawText || "").trim();
    const lower = text.toLowerCase();

    if (state.activeGame && state.activeGame.type === "trivia") {
      const item = state.activeGame.item;
      if (/\b(hint)\b/i.test(lower)) {
        setMood("thinking", "Hint Time 🤔");
        return { text: `Here's a hint: ${item.hint}`, intent: "trivia_hint", expression: state.expression, variantId: state.expressionVariant };
      }
      if (/\b(stop|quit|skip|give up)\b/i.test(lower)) {
        state.activeGame = null;
        setMood("shy", "Gentle ~");
        return { text: `No worries at all! The answer was **${item.a[0].toUpperCase()}**. Want to try another one later?`, intent: "trivia_skip", expression: state.expression, variantId: state.expressionVariant };
      }
      const matched = item.a.some((ans) => lower.includes(ans.toLowerCase()));
      state.activeGame = null;
      if (matched) {
        adjustAffection(3);
        setMood("happy", "Impressed! 🌟", "happy_star");
        return { text: `Spot on!! **${item.a[0].toUpperCase()}** is right! You're pretty sharp~`, intent: "trivia_correct", expression: state.expression, variantId: state.expressionVariant };
      }
      setMood("shy", "Close One 😳");
      return { text: `Ooh, close! The answer I had was **${item.a[0].toUpperCase()}**. Good try though!`, intent: "trivia_wrong", expression: state.expression, variantId: state.expressionVariant };
    }

    const inlineTeachMatch = text.match(/^teach:\s*(.+?)\s*=>\s*(.+)$/i);
    if (inlineTeachMatch) {
      const trigger = inlineTeachMatch[1].trim().toLowerCase();
      const reply = inlineTeachMatch[2].trim();
      if (trigger && reply) {
        const stamp = nowStamp();
        state.customRules.unshift({ id: createId(), category: "rule", trigger, reply, topic: "Custom Q&A", date: stamp.date, time: stamp.time, ts: stamp.ts });
        adjustAffection(2);
        setMood("happy", "Learned It! 😄", "happy_grin");
        return { text: `Got it! Whenever you say **"${trigger}"**, I'll reply with: "${reply}"`, intent: "inline_teach", expression: state.expression, variantId: state.expressionVariant };
      }
    }

    const customHit = state.customRules.find((r) => r.trigger && lower.includes(r.trigger.toLowerCase()));
    if (customHit) {
      setMood("smug", "Remembered! 😉", "smug_wink");
      return { text: customHit.reply, intent: "custom_rule", expression: state.expression, variantId: state.expressionVariant };
    }

    const mathAns = evaluateMathExpression(text);
    if (mathAns !== null) {
      setMood("thinking", "Calculated 🤔");
      return { text: `Let's see... that equals **${mathAns}**!`, intent: "math", expression: state.expression, variantId: state.expressionVariant };
    }

    const learnedNotes = extractLongTermMemories(text);
    if (learnedNotes.length > 0) {
      adjustAffection(2);
      setMood("happy", "Noted! 🌸", "happy_radiant");
      const who = state.profile.name ? `, ${state.profile.name}` : "";
      return {
        text: stylizeWithPersona(`I've tucked that away in my memory${who} (${learnedNotes.join(", ")}). You can inspect or drag its neuron in the Memory Vault anytime!`, "happy"),
        intent: "memory_saved",
        expression: state.expression,
        variantId: state.expressionVariant
      };
    }

    if (/\b(rock paper scissors|rps)\b/i.test(lower)) {
      const moves = ["rock", "paper", "scissors"];
      const userMove = moves.find((m) => lower.includes(m)) || moves[Math.floor(Math.random() * moves.length)];
      const aoiMove = moves[Math.floor(Math.random() * moves.length)];
      let outcomeText = "It's a tie! Great minds think alike~";
      let expr = "surprised";
      let label = "Tie! 😮";

      if (
        (userMove === "rock" && aoiMove === "scissors") ||
        (userMove === "paper" && aoiMove === "rock") ||
        (userMove === "scissors" && aoiMove === "paper")
      ) {
        outcomeText = "Aww, you beat me! Nicely played!";
        expr = "shy";
        label = "Good Game 😳";
      } else if (userMove !== aoiMove) {
        outcomeText = "Hehe, I win this round!";
        expr = "smug";
        label = "Victory! 😏";
        adjustAffection(1);
      }

      setMood(expr, label);
      return { text: `You picked **${userMove}** and I picked **${aoiMove}** — ${outcomeText}`, intent: "game_rps", expression: state.expression, variantId: state.expressionVariant };
    }

    if (/\b(trivia|quiz)\b/i.test(lower)) {
      const pick = TRIVIA_BANK[Math.floor(Math.random() * TRIVIA_BANK.length)];
      state.activeGame = { type: "trivia", item: pick };
      setMood("thinking", "Trivia Time 🤔");
      return { text: `Trivia time! **${pick.q}** (Reply with your answer, ask for a "hint", or say "skip".)`, intent: "game_trivia", expression: state.expression, variantId: state.expressionVariant };
    }

    if (/\bfun fact\b/i.test(lower)) {
      const fact = FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)];
      setMood("happy", "Fun Fact! ✨", "happy_cheer");
      return { text: stylizeWithPersona(`Here's a fun fact: ${fact}`, "happy"), intent: "fun_fact", expression: state.expression, variantId: state.expressionVariant };
    }

    if (/\b(what do you remember|my memories|who am i|what is my name|my name)\b/i.test(lower)) {
      const parts = [];
      if (state.profile.name) parts.push(`your name is **${state.profile.name}**`);
      if (state.profile.location) parts.push(`you're in/from **${state.profile.location}**`);
      if (state.profile.role) parts.push(`your focus/role is **${state.profile.role}**`);
      if (state.profile.likes.length) parts.push(`you like **${state.profile.likes.slice(0, 3).join(", ")}**`);
      const extraCount = state.memories.length;

      setMood("happy", "Recalling ✨", "happy_star");
      if (!parts.length && !extraCount) {
        return { text: "I don't have much saved about you yet! Tell me your name, hobbies, or say 'remember that...' anytime.", intent: "memory_empty", expression: state.expression, variantId: state.expressionVariant };
      }
      return {
        text: `So far I know ${parts.length ? parts.join(", ") : "a few notes"}, and I have **${extraCount}** total memory item(s) in your private databank!`,
        intent: "memory_recall",
        expression: state.expression,
        variantId: state.expressionVariant
      };
    }

    const sentiment = analyzeSentiment(text);

    if (sentiment >= -1) {
      const early = smartEarlyReply(text, lower, sentiment);
      if (early) {
        state.lastTopic = "general";
        recordTopicLog("general", text);
        return early;
      }
    }

    const topicKey = matchTopicKnowledge(text);
    if (topicKey) {
      state.lastTopic = topicKey;
      recordTopicLog(topicKey, text);
      const pool = TOPIC_KNOWLEDGE[topicKey].replies;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      const expr = sentiment < -1 ? "concerned" : topicKey === "coding" ? "thinking" : "happy";
      const label = sentiment < -1 ? "Caring 💙" : undefined;
      setMood(expr, label);
      if (sentiment > 0) adjustAffection(1);
      return { text: stylizeWithPersona(chosen, expr), intent: `topic_${topicKey}`, expression: state.expression, variantId: state.expressionVariant };
    }

    if (/^(hi|hello|hey|yo|hiya|good morning|good afternoon|good evening)\b/i.test(lower)) {
      state.lastTopic = "general";
      recordTopicLog("general", text);
      adjustAffection(1);
      setMood("happy", "Cheerful ✨", "happy_cheer");
      const greetName = state.profile.name ? ` ${state.profile.name}` : "";
      return { text: stylizeWithPersona(`Hey${greetName}! How's your day going so far?`, "happy"), intent: "greeting", expression: state.expression, variantId: state.expressionVariant };
    }

    if (/\b(how are you|how r u|hru)\b/i.test(lower)) {
      setMood("happy", "Doing Great! 😄", "happy_grin");
      return { text: stylizeWithPersona("I'm doing great, thanks for asking! Always happy to hang out with you. What's on your mind?", "happy"), intent: "status_check", expression: state.expression, variantId: state.expressionVariant };
    }

    if (sentiment < -1) {
      state.lastTopic = "feelings";
      recordTopicLog("feelings", text);
      setMood("concerned", "Here for You 💙");
      return { text: "I'm sorry things feel rough right now. Want to vent about it, or should we do something light like a fun fact or trivia?", intent: "empathy", expression: state.expression, variantId: state.expressionVariant };
    }

    state.lastTopic = "general";
    recordTopicLog("general", text);
    return smartConversationReply(text, lower, sentiment);
  }

  function appendMessageToDOM(msg) {
    if (!els.messagesContainer) return;
    const row = document.createElement("div");
    row.className = `msg-row ${msg.sender === "user" ? "user" : "aoi"}`;

    if (msg.sender === "aoi") {
      const avatar = document.createElement("div");
      avatar.className = "msg-avatar";
      avatar.innerHTML = getAoiSVG(msg.expression || "happy", true, msg.variantId || null);
      row.appendChild(avatar);
    }

    const wrap = document.createElement("div");
    wrap.className = "msg-content-wrap";

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.innerHTML = formatMessageText(msg.text || "");
    wrap.appendChild(bubble);

    const meta = document.createElement("div");
    meta.className = "msg-meta";
    const timeSpan = document.createElement("span");
    timeSpan.textContent = msg.time || nowStamp().time;
    meta.appendChild(timeSpan);

    if (msg.sender === "aoi" && state.settings.showIntents && msg.intent) {
      const intentSpan = document.createElement("span");
      intentSpan.className = "intent-pill";
      intentSpan.textContent = msg.intent;
      meta.appendChild(intentSpan);
    }

    wrap.appendChild(meta);
    row.appendChild(wrap);
    els.messagesContainer.appendChild(row);
  }

  function scrollMessagesToBottom(force = false) {
    if (!els.messagesContainer) return;
    if (force || state.settings.autoScroll) {
      els.messagesContainer.scrollTop = els.messagesContainer.scrollHeight;
    }
  }

  function renderAllMessages() {
    if (!els.messagesContainer) return;
    const span = Number(state.settings.contextSpan) || 30;
    const visibleMessages = state.messages.slice(-span);
    els.messagesContainer.innerHTML = "";
    for (const msg of visibleMessages) appendMessageToDOM(msg);
    scrollMessagesToBottom(true);
  }

  /* ====================================================================
     7b. LINK MIND: read, understand and discuss links
     ==================================================================== */
  const LB = window.LinkBrain || null;
  const linkStore = LB ? LB.createStore("aoi-link-mind") : null;
  const linkRuntime = new Map();
  let linkServerCache = null;

  const LINK_LINES = {
    balanced: { done: "I read it! Here's what I found:", fail: "I couldn't read that one." },
    deredere: { done: "I read the whole thing for you! 💕 Here's what it says:", fail: "Aww, I couldn't open that one... I'm sorry! 💦" },
    tsundere: { done: "H-hmph, I read it all. It's not like I did it just for you! Here:", fail: "Tch, I couldn't open it. Don't blame me, baka!" },
    kuudere: { done: "Finished reading. Here's the gist:", fail: "I could not open that link." },
    dandere: { done: "U-um... I read it... here's what I understood...", fail: "S-sorry... I couldn't open it..." },
    himedere: { done: "I have graced this page with my attention. Behold the findings:", fail: "This link is unworthy of me. It would not open." },
    genki: { done: "DONE reading!! Check this out!! ⚡", fail: "Aww, it wouldn't open!! Let's try another one!!" },
    yandere: { done: "I read it just for you~ 💗 Here's everything:", fail: "It wouldn't open... but I'll keep trying for you, okay? 💗" },
    sadodere: { done: "Fufu~ I did your homework for you. Here's the gist:", fail: "Oh? It wouldn't open. Did you give me a bad link~?" },
    oneesan: { done: "Ara, I've read it for you, dear. Here's the gist:", fail: "Ara, I couldn't open that one, dear." },
    kamidere: { done: "I have consulted this mortal text. Hear my summary:", fail: "Even a goddess cannot open this scroll." },
    chunibyo: { done: "Fufufu... the forbidden scroll is decoded! Behold:", fail: "The seal on this scroll is too strong!" },
    chill: { done: "Cool, got through it. Here's the gist:", fail: "Couldn't open that one, sorry." }
  };
  const linkLine = (kind) => (LINK_LINES[getPersonaId()] || LINK_LINES.balanced)[kind];

  function linkHost(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  }

  function ytTimeLink(doc, t) {
    const label = LB.fmtTime(t);
    const href = LB.youtubeLink(doc, t);
    return href ? `[${label}](${href})` : label;
  }

  function sourcesLine(doc, sources) {
    if (!sources || !sources.length) return "";
    const parts = sources.map((s) => {
      let label = s.label || "";
      if (doc.kind === "video" && s.t !== undefined) label = ytTimeLink(doc, s.t);
      return label ? `[${s.n}] ${label}` : `[${s.n}]`;
    });
    return `\n\nSources: ${parts.join(" · ")}`;
  }

  function isHostedPage() {
    return /^https:$/.test(window.location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
  }

  // The public reader is on by default for hosted pages (no helper can be assumed), off when running locally.
  function useFallback() {
    const v = state.settings.linkFallback;
    return v === null || v === undefined ? isHostedPage() : !!v;
  }

  let linkServerMissAt = 0;
  async function resolveLinkServer(force = false) {
    const hosted = isHostedPage();
    const typed = String(state.settings.linkServer || "").trim().replace(/\/$/, "");
    const cands = [];
    if (typed) cands.push(typed);
    if (!hosted && /^https?:/.test(window.location.protocol)) cands.push(window.location.origin);
    // Probing the visitor's own computer can trigger a browser permission prompt, so hosted pages only do it on request.
    if (!hosted || force || state.settings.linkLocalHelper) cands.push("http://localhost:8787", "http://127.0.0.1:8787");
    const uniq = [...new Set(cands)];
    if (!uniq.length) return null;
    if (linkServerCache && uniq.includes(linkServerCache)) return linkServerCache;
    if (!force && Date.now() - linkServerMissAt < 60000) return null;
    const results = await Promise.all(uniq.map((c) => LB.probeServer(c, c === typed ? 9000 : 1500)));
    const idx = results.findIndex(Boolean);
    if (idx >= 0) {
      linkServerCache = uniq[idx];
      linkServerMissAt = 0;
      if (/localhost|127\.0\.0\.1/.test(uniq[idx]) && hosted) state.settings.linkLocalHelper = true;
      return linkServerCache;
    }
    linkServerCache = null;
    linkServerMissAt = Date.now();
    return null;
  }

  async function directBrowserRead(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const dom = new DOMParser().parseFromString(html, "text/html");
    dom.querySelectorAll("script,style,nav,header,footer,aside,form,noscript").forEach((n) => n.remove());
    const paras = Array.from(dom.querySelectorAll("h1,h2,h3,p,li"))
      .map((n) => {
        const t = n.textContent.replace(/\s+/g, " ").trim();
        return /^H[1-3]$/.test(n.tagName) ? `## ${t}` : t;
      })
      .filter((t) => t.length > 30 || t.startsWith("## "));
    const text = paras.join("\n\n");
    if (text.length < 200) throw new Error("no readable text");
    return LB.normalizeDoc({ url, finalUrl: url, kind: "article", title: (dom.title || linkHost(url)).trim(), siteName: linkHost(url), text, method: "browser-direct" });
  }

  async function buildEntry(doc) {
    const chunks = LB.chunkDoc(doc);
    return { doc, chunks, index: LB.buildIndex(chunks), cache: doc._cache || {} };
  }

  async function loadLinkRuntime(id) {
    if (linkRuntime.has(id)) return linkRuntime.get(id);
    if (!linkStore) return null;
    const doc = await linkStore.get(id);
    if (!doc) return null;
    const entry = await buildEntry(doc);
    linkRuntime.set(id, entry);
    return entry;
  }

  function persistEntry(entry) {
    if (linkStore) linkStore.put({ ...entry.doc, _cache: entry.cache });
  }

  async function registerDoc(doc) {
    const entry = await buildEntry(doc);
    linkRuntime.set(doc.id, entry);
    persistEntry(entry);
    const meta = {
      id: doc.id,
      url: doc.finalUrl || doc.url,
      title: doc.title,
      kind: doc.kind,
      site: doc.siteName || linkHost(doc.url),
      words: doc.wordCount,
      desc: LB.describeDoc(doc),
      readAt: Date.now()
    };
    state.links = [meta, ...(state.links || []).filter((l) => l.id !== doc.id)];
    while (state.links.length > 30) {
      const old = state.links.pop();
      linkRuntime.delete(old.id);
      if (linkStore) linkStore.remove(old.id);
    }
    state.activeLinkId = doc.id;
    saveState();
    renderLinkUI();
    return entry;
  }

  async function openLink(url, { refresh = false, onStage = () => {} } = {}) {
    const id = LB.docId(url);
    if (!refresh) {
      const hit = await loadLinkRuntime(id);
      if (hit && Date.now() - new Date(hit.doc.fetchedAt || 0).getTime() < 6 * 3600 * 1000) {
        state.activeLinkId = id;
        saveState();
        renderLinkUI();
        return hit;
      }
    }
    let doc = null;
    let lastErr = null;
    onStage("Fetching the page...");
    const base = await resolveLinkServer();
    if (base) {
      try {
        doc = await LB.readViaServer(base, url, { refresh, token: state.settings.linkToken || "" });
      } catch (e) {
        lastErr = e;
        if (e.code === "NO_SERVER") linkServerCache = null;
      }
    }
    if (!doc && useFallback()) {
      onStage("Using the public reader...");
      try {
        doc = await LB.readViaPublicReader(url, { endpoint: state.settings.linkReaderUrl || undefined });
      } catch (e) {
        lastErr = lastErr || e;
      }
    }
    if (!doc && !base) {
      try {
        doc = await directBrowserRead(url);
      } catch {
        /* most sites block this; handled below */
      }
    }
    if (!doc) {
      const err = lastErr || new Error("Could not read that link.");
      if (!base && !useFallback()) err.code = "NO_SERVER";
      throw err;
    }
    onStage("Understanding it...");
    return registerDoc(doc);
  }

  function noteLines(doc) {
    const notes = [...(doc.notes || [])];
    if (doc.truncated) notes.push("The source is very long, so I only read the first part.");
    return notes.length ? `\n\nNote: ${notes.join(" ")}` : "";
  }

  function docHead(doc) {
    const meta = [LB.describeDoc(doc), doc.author && `by ${doc.author}`, doc.siteName].filter(Boolean).join(" · ");
    return `**${doc.title}**\n${meta}`;
  }

  function extractiveText(entry, mode) {
    const { doc, chunks } = entry;
    const head = docHead(doc);
    const stamp = (s) => (doc.kind === "video" && s.t !== undefined ? `${ytTimeLink(doc, s.t)} ` : s.page ? `(p.${s.page}) ` : "");
    if (!chunks.length) return `${head}\n\nThere was nothing readable in it.${noteLines(doc)}`;
    if (mode === "keypoints") {
      const kp = LB.keyPoints(doc, chunks, 6);
      return `${head}\n\n**Key points**\n${kp.map((s) => `• ${stamp(s)}${s.text}`).join("\n")}${noteLines(doc)}`;
    }
    if (mode === "outline") {
      const o = LB.outline(doc, chunks, 10);
      if (!o.length) return `${head}\n\nThis one has no clear sections to outline. I can summarize it or answer questions instead.${noteLines(doc)}`;
      const rows = o.map((i) => {
        const when = i.t !== undefined ? ytTimeLink(doc, i.t) : i.label;
        return `• ${when}${when && i.title ? " - " : ""}${i.title}`;
      });
      return `${head}\n\n**Outline**\n${rows.join("\n")}${noteLines(doc)}`;
    }
    const sum = LB.summarize(doc, chunks);
    const lead = sum.slice(0, 2).map((s) => s.text).join(" ");
    const rest = LB.keyPoints(doc, chunks, 5).filter((k) => !sum.slice(0, 2).some((s) => s.text === k.text)).slice(0, 4);
    const topics = LB.keyTerms(chunks, 6).join(", ");
    const intro = mode === "eli5" ? "I can only rewrite things in simpler words when a Smart AI is connected (Settings). Here's the short version:\n\n" : "";
    return `${head}\n\n${intro}${lead}${rest.length ? `\n\n**Key points**\n${rest.map((s) => `• ${stamp(s)}${s.text}`).join("\n")}` : ""}${topics ? `\n\n**Topics:** ${topics}` : ""}${noteLines(doc)}`;
  }

  async function aiSummaryText(entry, mode, onStage) {
    const { doc, chunks } = entry;
    const persona = getPersona().ai;
    let msgs;
    if (doc.wordCount <= 3000) {
      msgs = LB.directMessages(doc, chunks.map((c) => c.text).join("\n\n"), mode, persona);
    } else {
      const plan = LB.planSections(doc, chunks, { maxSections: 10 });
      const notes = new Array(plan.sections.length);
      let next = 0;
      let done = 0;
      const worker = async () => {
        while (next < plan.sections.length) {
          const i = next++;
          const m = LB.mapMessages(doc, plan.sections[i], i, plan.sections.length);
          notes[i] = await callAI({ system: m.system, messages: [{ role: "user", content: m.user }], maxTokens: 420, temperature: 0.2 });
          done++;
          onStage(`Reading part ${done} of ${plan.sections.length}...`);
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      msgs = LB.reduceMessages(doc, notes.map((n, i) => `Part ${i + 1}${plan.sections[i].label ? ` (${plan.sections[i].label})` : ""}:\n${n}`), mode, persona);
      if (plan.coverage < 0.95) msgs.user += `\n\n(Only about ${Math.round(plan.coverage * 100)}% of the source was covered because it is very long.)`;
    }
    onStage("Writing it up...");
    const body = await callAI({ system: msgs.system, messages: [{ role: "user", content: msgs.user }], maxTokens: 650, temperature: 0.4 });
    return `${docHead(doc)}\n\n${body}${noteLines(doc)}`;
  }

  async function linkSummary(entry, mode, onStage = () => {}) {
    const key = mode + (aiConfigured() && mode !== "outline" ? "+ai" : "");
    if (entry.cache[key]) return entry.cache[key];
    let result = null;
    if (aiConfigured() && mode !== "outline" && entry.chunks.length) {
      try {
        result = { text: await aiSummaryText(entry, mode, onStage), method: "ai" };
      } catch (err) {
        showBanner(`Smart AI couldn't summarize it (${err && err.message ? err.message : "error"}). Using the built-in summary.`);
      }
    }
    if (!result) result = { text: extractiveText(entry, mode), method: "built-in" };
    if (result.method === "ai" || mode === "outline" || !aiConfigured()) {
      entry.cache[key] = result;
      persistEntry(entry);
    }
    return result;
  }

  function chatHistoryFor(limit = 7) {
    const h = state.messages
      .filter((m) => !m.pending)
      .slice(-limit)
      .map((m) => ({ role: m.sender === "user" ? "user" : "assistant", content: String(m.text || "").slice(0, 700) }));
    while (h.length && h[0].role === "assistant") h.shift();
    return h;
  }

  async function linkAnswer(entry, question, intentType) {
    const { doc, index, chunks } = entry;
    if (intentType === "quote") {
      const a = LB.answerExtractive(doc, index, question, { maxSentences: 2 });
      if (!a.answer) return { text: `I couldn't find a passage in **${doc.title}** that matches that.`, confidence: 0 };
      const quotes = a.sources.map((s) => `"${s.text.replace(/\s+/g, " ").slice(0, 320)}${s.text.length > 320 ? "..." : ""}" (${doc.kind === "video" && s.t !== undefined ? ytTimeLink(doc, s.t) : s.label || `part ${s.n}`})`);
      return { text: `Here's where it comes up:\n\n${quotes.join("\n\n")}`, confidence: a.confidence };
    }
    const found = LB.search(index, question, 5);
    if (aiConfigured() && chunks.length) {
      try {
        let picks = found.hits.map((h) => h.chunk);
        if (picks.length < 3) {
          [chunks[0], chunks[chunks.length - 1]].forEach((c) => c && !picks.includes(c) && picks.push(c));
        }
        picks = picks.slice(0, 5).sort((a, b) => a.i - b.i);
        const passages = picks.map((c) => ({ label: c.t !== undefined && doc.kind === "video" ? LB.fmtTime(c.t) : c.label, text: c.text }));
        const system = LB.groundedSystem(doc, passages, getPersona().ai);
        const text = await callAI({ system, messages: chatHistoryFor(7), maxTokens: 480, temperature: 0.3 });
        const sources = picks.map((c, i) => ({ n: i + 1, label: c.label, t: c.t }));
        return { text: text + sourcesLine(doc, sources), confidence: Math.max(found.coverage, 0.5), ai: true };
      } catch (err) {
        showBanner(`Smart AI couldn't answer from the link (${err && err.message ? err.message : "error"}). Using the built-in reader.`);
      }
    }
    const a = LB.answerExtractive(doc, index, question);
    if (!a.answer || a.confidence < 0.35) {
      const closest = a.sources && a.sources[0] ? `\n\nThe closest part I found:\n"${a.sources[0].text.replace(/\s+/g, " ").slice(0, 260)}..." (${doc.kind === "video" && a.sources[0].t !== undefined ? ytTimeLink(doc, a.sources[0].t) : a.sources[0].label || "start"})` : "";
      return { text: `I couldn't find a clear answer to that in **${doc.title}**.${closest}`, confidence: a.confidence || 0 };
    }
    return { text: a.answer + sourcesLine(doc, a.sources), confidence: a.confidence };
  }

  async function respondFromLink(entry, text, intentType, onStage) {
    if (["summary", "keypoints", "outline", "eli5"].includes(intentType)) return linkSummary(entry, intentType, onStage);
    return linkAnswer(entry, text, intentType);
  }

  function pushPending(text) {
    const m = { sender: "aoi", text, intent: "link_reading", pending: true, expression: "thinking", variantId: "think_ponder", time: nowStamp().time };
    state.messages.push(m);
    renderAllMessages();
    return m;
  }

  function resolvePending(m, text, intent) {
    delete m.pending;
    m.text = text;
    m.intent = intent;
    m.expression = state.expression;
    m.variantId = state.expressionVariant;
    m.time = nowStamp().time;
    renderCharacterUI();
    renderAllMessages();
    saveState();
  }

  function saveLinkMemory(entry) {
    const { doc, chunks } = entry;
    const url = doc.finalUrl || doc.url;
    if (state.memories.some((m) => m.url === url)) return;
    const sum = chunks.length ? LB.summarize(doc, chunks, { sentences: 2 }).map((s) => s.text).join(" ") : doc.description || "";
    addMemoryEntry({
      category: doc.kind === "video" ? "video" : "link",
      title: doc.title.slice(0, 75),
      summary: (sum || `Saved ${doc.kind} from ${doc.siteName || linkHost(url)}.`).slice(0, 360),
      url,
      topic: doc.kind === "video" ? "Video" : "Web Link"
    });
  }

  function linkFailText(err, url) {
    const lead = linkLine("fail");
    if (err && err.code === "NO_SERVER") {
      const hosted = /^https:/.test(window.location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
      if (hosted) {
        return `${lead}\n\nBrowsers can't open most websites directly, so I use a small helper for that and I can't find it. Run it on your computer (npm start), or put its address in Settings, AI & Personality, Link Mind. You can also turn on the public reader there.`;
      }
      return `${lead}\n\nBrowsers can't open most websites directly, so I use a small helper for that and it isn't running. Start it with \`npm install\` then \`npm start\` in my folder and open http://localhost:8787 (see the README). You can also turn on the public reader in Settings, AI & Personality, Link Mind.`;
    }
    return `${lead}\n\n${err && err.message ? err.message : "Something went wrong."} (${linkHost(url)})`;
  }

  async function handleLinkMessage(text, urls) {
    const list = urls.slice(0, 3);
    const remainder = text.replace(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi, "").replace(/\s+/g, " ").trim();
    const intent = LB.detectIntent(remainder);
    for (const url of list) {
      const pending = pushPending(`📖 Opening ${linkHost(url)}...`);
      setMood("thinking", "Reading 📖", "think_ponder");
      try {
        const entry = await openLink(url, { onStage: (s) => { pending.text = `📖 ${s}`; renderAllMessages(); } });
        saveLinkMemory(entry);
        const wantsSomething = remainder.length >= 4 && intent.type !== "none";
        const res = await respondFromLink(entry, remainder || "summary", wantsSomething ? intent.type : "summary", (s) => { pending.text = `📖 ${s}`; renderAllMessages(); });
        setMood("happy", "Got it! 📚");
        const tip = wantsSomething ? "" : "\n\nAsk me anything about it, or try: key points · outline · explain it simply.";
        resolvePending(pending, `${linkLine("done")}\n\n${res.text}${tip}`, "link_summary");
      } catch (err) {
        setMood("concerned", "Couldn't open it");
        resolvePending(pending, linkFailText(err, url), "link_error");
        if (err && err.code === "NO_SERVER" && !state.memories.some((m) => m.url === url)) {
          addMemoryEntry({ category: "link", title: `Link: ${linkHost(url)}`, summary: `Bookmarked ${url}. I could not read it yet.`, url, topic: "Web Link" });
        }
      }
    }
    saveState();
  }

  async function activeLinkEntry() {
    if (!state.activeLinkId) return null;
    const entry = await loadLinkRuntime(state.activeLinkId);
    if (!entry) {
      state.links = (state.links || []).filter((l) => l.id !== state.activeLinkId);
      state.activeLinkId = null;
      renderLinkUI();
    }
    return entry;
  }

  function pickLinkByTitle(text) {
    if ((state.links || []).length < 2) return null;
    const words = new Set(LB.tokenize(text));
    const refers = LB.refersToLink(text) || /\b(link|video|article|page|pdf|paper|document|post|site|clip|episode|blog|podcast)\b/i.test(text);
    let best = null;
    let bestScore = 0;
    for (const l of state.links) {
      const titleToks = [...new Set(LB.tokenize(l.title))];
      const allToks = [...new Set(LB.tokenize(`${l.title} ${l.site || ""}`))];
      const titleHits = titleToks.filter((t) => words.has(t)).length;
      const allHits = allToks.filter((t) => words.has(t)).length;
      const ok = (refers && titleHits >= Math.min(2, Math.ceil(titleToks.length / 2)) && titleHits >= 1) || allHits >= 2;
      const score = titleHits / Math.max(1, titleToks.length) + allHits / Math.max(1, allToks.length);
      if (ok && score > bestScore) {
        best = l;
        bestScore = score;
      }
    }
    return best && best.id !== state.activeLinkId ? best : null;
  }

  async function maybeAnswerFromLink(text) {
    if (!LB || !(state.links || []).length) return false;
    const lower = text.toLowerCase();
    const say = (msgText, intent, expr = "happy") => {
      setMood(expr);
      state.messages.push({ sender: "aoi", text: msgText, intent, expression: state.expression, variantId: state.expressionVariant, time: nowStamp().time });
      renderCharacterUI();
      renderAllMessages();
      saveState();
    };
    if (state.activeLinkId && /\b(forget|close|drop|clear|stop (?:reading|discussing))\b.*\b(link|video|article|page|pdf|paper|it)\b/.test(lower) && text.split(/\s+/).length <= 7) {
      state.activeLinkId = null;
      renderLinkUI();
      say("Okay, I've put that link away. Paste a new one anytime!", "link_closed");
      return true;
    }
    if (/\b(my links|which links|what links|link library|what have you read|what did you read)\b/.test(lower)) {
      const rows = state.links.slice(0, 8).map((l, i) => `${i + 1}. **${l.title}** (${l.kind}, ${l.desc || l.site})`);
      say(`Here's what I've read so far:\n\n${rows.join("\n")}\n\nMention one by name and I'll switch to it.`, "link_library");
      return true;
    }
    const switchTo = pickLinkByTitle(text);
    if (switchTo) {
      state.activeLinkId = switchTo.id;
      renderLinkUI();
    }
    const entry = await activeLinkEntry();
    if (!entry) return false;
    const decision = LB.shouldAskLink(text, entry.doc, entry.index);
    if (!decision.ask && !switchTo) return false;
    const intentType = (decision.intent && decision.intent.type) || "question";
    els.typingIndicator?.classList.add("active");
    scrollMessagesToBottom();
    setMood("thinking", "Checking the source 🔎");
    try {
      const res = await respondFromLink(entry, text, intentType === "none" ? "question" : intentType, () => {});
      els.typingIndicator?.classList.remove("active");
      say(res.text, "link_answer", res.confidence >= 0.5 ? "happy" : "thinking");
    } catch (err) {
      els.typingIndicator?.classList.remove("active");
      say(`I couldn't answer that from the link (${err && err.message ? err.message : "error"}).`, "link_error", "concerned");
    }
    return true;
  }

  function forgetLink(id) {
    state.links = (state.links || []).filter((l) => l.id !== id);
    linkRuntime.delete(id);
    if (linkStore) linkStore.remove(id);
    if (state.activeLinkId === id) state.activeLinkId = null;
    saveState();
    renderLinkUI();
  }

  function renderLinkUI() {
    const chip = document.getElementById("linkChip");
    const meta = (state.links || []).find((l) => l.id === state.activeLinkId);
    if (chip) {
      chip.classList.toggle("hidden", !meta);
      if (meta) {
        document.getElementById("linkChipTitle").textContent = `${meta.kind === "video" ? "🎬" : meta.kind === "pdf" ? "📄" : "📖"} ${meta.title}`;
        document.getElementById("linkChipMeta").textContent = meta.desc || meta.site || "";
        const outlineBtn = document.getElementById("linkChipOutline");
        if (outlineBtn) outlineBtn.textContent = meta.kind === "video" ? "Timestamps" : "Outline";
      }
    }
    const list = document.getElementById("linkLibraryList");
    if (list) {
      list.innerHTML = (state.links || []).length
        ? state.links
            .map((l) => `<div class="link-row${l.id === state.activeLinkId ? " active" : ""}"><div class="link-row-info"><div class="link-row-title">${escapeHtml(l.title)}</div><div class="link-row-meta">${escapeHtml(l.kind)} · ${escapeHtml(l.desc || l.site || "")}</div></div><div class="link-row-actions"><button type="button" class="ui-btn" data-link-act="use" data-link-id="${l.id}">Chat</button><button type="button" class="ui-btn" data-link-act="refresh" data-link-id="${l.id}">Refresh</button><button type="button" class="ui-btn" data-link-act="forget" data-link-id="${l.id}">Forget</button></div></div>`)
            .join("")
        : `<div class="text-[11px] text-[var(--text-muted)]">No links read yet. Paste one in the chat!</div>`;
    }
  }

  async function handleSendMessage(rawInput) {
    const cleanText = String(rawInput || "").trim();
    if (!cleanText) return;

    const myToken = ++replyTokenCounter;
    const stamp = nowStamp();
    state.messages.push({ sender: "user", text: cleanText, time: stamp.time });
    renderAllMessages();
    saveState();

    const urls = LB ? LB.extractUrls(cleanText) : extractUrls(cleanText);
    if (LB && urls.length > 0 && state.settings.linkAutoRead !== false) {
      await handleLinkMessage(cleanText, urls);
      return;
    }
    if (LB && (await maybeAnswerFromLink(cleanText))) return;

    const speed = state.settings.typingSpeed || "natural";
    const delayMs = speed === "instant" ? 0 : speed === "slow" ? 900 : 380;

    if (delayMs > 0) {
      els.typingIndicator?.classList.add("active");
      scrollMessagesToBottom();
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      if (myToken !== replyTokenCounter) return;
      els.typingIndicator?.classList.remove("active");
    }

    let responseObj = generateAoiResponse(cleanText);

    if (shouldUseAI(responseObj)) {
      els.typingIndicator?.classList.add("active");
      scrollMessagesToBottom();
      try {
        const aiText = await callAI();
        if (myToken !== replyTokenCounter) return;
        setMood(analyzeSentiment(aiText) > 0 ? "happy" : "thinking");
        responseObj = { text: aiText, intent: "ai_reply", expression: state.expression, variantId: state.expressionVariant };
      } catch (err) {
        if (myToken !== replyTokenCounter) return;
        showBanner(`Smart AI isn't reachable (${err && err.message ? err.message : "error"}). Using Aoi's built-in brain instead.`);
      }
      els.typingIndicator?.classList.remove("active");
    }

    if (
      state.settings.webLookup &&
      responseObj.intent !== "ai_reply" &&
      (responseObj.needsLookup ||
        (responseObj.intent === "conversational_reply" &&
          /^(?:who is|what is|what are|tell me about|search for|look up)\s+/i.test(cleanText)))
    ) {
      els.typingIndicator?.classList.add("active");
      const webInfo = await fetchWebSummary(cleanText);
      if (myToken !== replyTokenCounter) return;
      els.typingIndicator?.classList.remove("active");
      if (webInfo && webInfo.text) {
        setMood("thinking", `${webInfo.source} Info 🤔`);
        responseObj = {
          text: `According to **${webInfo.title}** (${webInfo.source}): ${trimToSentences(webInfo.text)}`,
          intent: "web_lookup",
          expression: state.expression,
          variantId: state.expressionVariant
        };
      }
    }

    state.messages.push({
      sender: "aoi",
      text: responseObj.text,
      intent: responseObj.intent,
      expression: responseObj.expression || state.expression,
      variantId: responseObj.variantId || state.expressionVariant,
      time: nowStamp().time
    });
    renderCharacterUI();
    renderAllMessages();
    saveState();
  }

  /* ====================================================================
     8. TEACH MODAL & NEURO-DATABANK
     ==================================================================== */
  function renderCustomRules() {
    if (!els.teachCountLabel || !els.customRulesList) return;
    els.teachCountLabel.textContent = String(state.customRules.length);
    if (!state.customRules.length) {
      els.customRulesList.innerHTML = `<div class="muted-box p-3.5 rounded-xl text-xs text-[var(--text-muted)]">No custom Q&amp;A rules yet. Add one above or type <code>teach: hi =&gt; hey!</code> in chat.</div>`;
      return;
    }
    els.customRulesList.innerHTML = state.customRules
      .map(
        (rule) => `
      <div class="muted-box p-3.5 rounded-xl flex items-start justify-between gap-3 drawer-anim">
        <div class="text-xs space-y-1">
          <div><span class="font-semibold text-rose-500">Trigger:</span> ${escapeHtml(rule.trigger)}</div>
          <div><span class="font-semibold">Reply:</span> ${escapeHtml(rule.reply)}</div>
          <div class="text-[10.5px] text-[var(--text-muted)]">${escapeHtml(rule.date || "")} ${escapeHtml(rule.time || "")}</div>
        </div>
        <button type="button" data-delete-rule="${rule.id}" class="ui-btn text-xs px-2.5 py-1 rounded-lg bg-red-500/15 text-red-500 hover:bg-red-500/25 shrink-0">Delete</button>
      </div>
    `
      )
      .join("");
  }

  let activeVaultCategory = "all";
  let selectedInspectorId = null;
  let editingBranchKey = null;
  const neuroOrbPositions = {};
  const neuroView = { scale: 1, panX: 0, panY: 0 };

  const BASE_BRANCHES = [
    { key: "basics", title: "Basics & Name", icon: "🪪", color: "#38bdf8", x: 0.22, y: 0.28 },
    { key: "hobbies", title: "Hobbies", icon: "🎨", color: "#22c55e", x: 0.22, y: 0.72 },
    { key: "links", title: "Links & Media", icon: "🔗", color: "#a855f7", x: 0.76, y: 0.28 },
    { key: "topics", title: "Topics & Rules", icon: "✨", color: "#f43f5e", x: 0.76, y: 0.72 }
  ];

  function getNeuroSpaceMetrics() {
    const rect = els.neuroCanvas ? els.neuroCanvas.getBoundingClientRect() : { width: 700, height: 380 };
    const baseW = Math.max(320, rect.width || 700);
    const baseH = Math.max(240, rect.height || 380);

    let maxAbsX = 1;
    let maxAbsY = 1;
    for (const pos of Object.values(neuroOrbPositions)) {
      if (!pos) continue;
      if (Math.abs(pos.xPct) > maxAbsX) maxAbsX = Math.abs(pos.xPct);
      if (Math.abs(pos.yPct) > maxAbsY) maxAbsY = Math.abs(pos.yPct);
    }

    const totalItems =
      (state.memories?.length || 0) +
      (state.topicLogs?.length || 0) +
      (state.customRules?.length || 0) +
      (state.customBranches?.length || 0);

    const growthSteps = Math.max(0, totalItems - 6);
    const contentGrowth = Math.min(3.5, 1 + Math.sqrt(growthSteps) * 0.22);
    const dragGrowth = Math.max(1, (Math.max(maxAbsX, maxAbsY) - 0.85) * 1.45 + 1);
    const growthFactor = Math.min(5.0, Math.max(contentGrowth, dragGrowth));

    return { spaceW: Math.round(baseW * growthFactor), spaceH: Math.round(baseH * growthFactor) };
  }

  function getAllBranchesMeta() {
    const custom = (state.customBranches || []).map((cb, idx) => ({
      key: cb.key,
      title: cb.title,
      icon: cb.icon || "🧠",
      color: cb.color || "#f59e0b",
      x: typeof cb.x === "number" ? cb.x : 0.36 + (idx % 3) * 0.16,
      y: typeof cb.y === "number" ? cb.y : 0.46 + (idx % 2 === 0 ? -0.1 : 0.14),
      isCustom: true
    }));
    const merged = BASE_BRANCHES.map((base) => {
      const override = custom.find((c) => c.key === base.key);
      return override ? { ...base, title: override.title } : base;
    });
    const extraCustom = custom.filter((c) => !BASE_BRANCHES.some((b) => b.key === c.key));
    return [...merged, ...extraCustom];
  }

  function applyNeuroViewportTransform() {
    if (!els.neuroViewport) return;
    const { spaceW, spaceH } = getNeuroSpaceMetrics();
    els.neuroViewport.style.width = `${spaceW}px`;
    els.neuroViewport.style.height = `${spaceH}px`;
    els.neuroViewport.style.transform = `translate(${neuroView.panX}px, ${neuroView.panY}px) scale(${neuroView.scale})`;
    if (els.neuroZoomLabel) els.neuroZoomLabel.textContent = `${Math.round(neuroView.scale * 100)}%`;
  }

  function setNeuroZoom(nextScale, anchorClientX = null, anchorClientY = null) {
    if (!els.neuroCanvas) return;
    const clamped = Math.max(0.5, Math.min(2.2, Math.round(nextScale * 100) / 100));
    const rect = els.neuroCanvas.getBoundingClientRect();
    const cx = anchorClientX !== null ? anchorClientX - rect.left : rect.width / 2;
    const cy = anchorClientY !== null ? anchorClientY - rect.top : rect.height / 2;

    const worldX = (cx - neuroView.panX) / neuroView.scale;
    const worldY = (cy - neuroView.panY) / neuroView.scale;

    neuroView.scale = clamped;
    neuroView.panX = cx - worldX * neuroView.scale;
    neuroView.panY = cy - worldY * neuroView.scale;
    applyNeuroViewportTransform();
  }

  function renderVaultCategoryFilters() {
    if (!els.vaultCategoryFilters) return;
    const branches = getAllBranchesMeta();
    const buttonsHtml = [
      `<button type="button" data-vault-cat="all" class="vault-cat-btn ui-btn px-3.5 py-1.5 rounded-full text-xs font-semibold ${activeVaultCategory === "all" ? "bg-rose-500 text-white" : "muted-box"}">All Neurons</button>`,
      ...branches.map(
        (b) =>
          `<button type="button" data-vault-cat="${escapeHtml(b.key)}" class="vault-cat-btn ui-btn px-3.5 py-1.5 rounded-full text-xs font-semibold ${activeVaultCategory === b.key ? "bg-rose-500 text-white" : "muted-box"}">${escapeHtml(b.title)}</button>`
      )
    ];
    els.vaultCategoryFilters.innerHTML = buttonsHtml.join("");
  }

  function classifyNeuronCluster(item) {
    const allBranches = getAllBranchesMeta();
    const overrideKey = state.branchOverrides && state.branchOverrides[item.id];
    if (overrideKey) {
      const foundOverride = allBranches.find((b) => b.key === overrideKey);
      if (foundOverride) {
        return { key: foundOverride.key, label: foundOverride.title, icon: foundOverride.icon, color: foundOverride.color, hubX: foundOverride.x, hubY: foundOverride.y };
      }
    }

    const textBlob = `${item.title} ${item.summary} ${item.topic}`.toLowerCase();
    if (item.sourceType === "memory" && (item.category === "link" || item.category === "video")) {
      const b = allBranches.find((x) => x.key === "links");
      return { key: "links", label: b.title, icon: b.icon, color: b.color, hubX: b.x, hubY: b.y };
    }
    if (item.sourceType === "topic" || item.sourceType === "rule") {
      const b = allBranches.find((x) => x.key === "topics");
      return { key: "topics", label: b.title, icon: b.icon, color: b.color, hubX: b.x, hubY: b.y };
    }
    if (/\b(hobby|hobbies|draw|drawing|paint|read|reading|game|gaming|music|cook|cooking|anime|manga|photo|sport|like|likes)\b/i.test(textBlob)) {
      const b = allBranches.find((x) => x.key === "hobbies");
      return { key: "hobbies", label: b.title, icon: b.icon, color: b.color, hubX: b.x, hubY: b.y };
    }
    const b = allBranches.find((x) => x.key === "basics");
    return { key: "basics", label: b.title, icon: b.icon, color: b.color, hubX: b.x, hubY: b.y };
  }

  function getUnifiedVaultEntries() {
    const rawItems = [];

    for (const m of state.memories) {
      rawItems.push({
        id: m.id,
        sourceType: "memory",
        category: m.category,
        badge: m.category === "video" ? "Video Node" : m.category === "link" ? "Link Node" : "Memory Node",
        title: m.title,
        summary: m.summary,
        usage: "Stored in your private space databank and linked to related nodes in its neural branch.",
        url: m.url || "",
        topic: m.topic || "Basics",
        date: m.date || "",
        time: m.time || ""
      });
    }
    for (const t of state.topicLogs) {
      rawItems.push({
        id: t.id,
        sourceType: "topic",
        category: "topic",
        badge: "Topic Node",
        title: t.topic,
        summary: `Discussed in chat around: "${t.sampleText}".`,
        usage: "Groups conversation themes together so related topics stay connected.",
        url: "",
        topic: t.topic,
        date: t.date || "",
        time: t.time || ""
      });
    }
    for (const r of state.customRules) {
      rawItems.push({
        id: r.id,
        sourceType: "rule",
        category: "rule",
        badge: "Rule Node",
        title: `"${r.trigger}"`,
        summary: `Custom reply: "${r.reply}".`,
        usage: "Triggers automatically when you say this phrase.",
        url: "",
        topic: "Custom Q&A",
        date: r.date || "",
        time: r.time || ""
      });
    }

    const enriched = rawItems.map((it) => {
      const cluster = classifyNeuronCluster(it);
      return { ...it, clusterKey: cluster.key, clusterLabel: cluster.label, icon: cluster.icon, color: cluster.color, hubX: cluster.hubX, hubY: cluster.hubY };
    });

    const q = (els.vaultSearchInput?.value || "").trim().toLowerCase();
    return enriched.filter((it) => {
      if (activeVaultCategory !== "all" && it.clusterKey !== activeVaultCategory) return false;
      if (!q) return true;
      return it.title.toLowerCase().includes(q) || it.summary.toLowerCase().includes(q) || it.clusterLabel.toLowerCase().includes(q);
    });
  }

  function buildNeuroGraphItems() {
    const items = getUnifiedVaultEntries();
    const clustersMeta = getAllBranchesMeta();
    const nodes = [];
    const links = [];

    const visibleClusters = activeVaultCategory === "all" ? clustersMeta : clustersMeta.filter((c) => c.key === activeVaultCategory);

    for (const c of visibleClusters) {
      const hubId = `hub_${c.key}`;
      const members = items.filter((it) => it.clusterKey === c.key);

      if (!neuroOrbPositions[hubId]) neuroOrbPositions[hubId] = { xPct: c.x, yPct: c.y };

      nodes.push({
        id: hubId,
        isHub: true,
        branchKey: c.key,
        clusterKey: c.key,
        clusterLabel: c.title,
        icon: c.icon,
        color: c.color,
        title: c.title,
        sub: `${members.length} linked nodes`,
        summary: `${c.title} groups related memories, hobbies, basics, or links together in your private space.`,
        usage: "Click to inspect or rename this neural branch, or drag to arrange.",
        topic: c.title,
        date: "Neural Branch",
        time: "",
        url: ""
      });

      members.forEach((m, idx) => {
        if (!neuroOrbPositions[m.id]) {
          const ring = Math.floor(idx / 8) + 1;
          const angle = (idx / Math.max(Math.min(members.length, 8), 1)) * Math.PI * 2 + ring * 0.4;
          neuroOrbPositions[m.id] = {
            xPct: c.x + Math.cos(angle) * 0.095 * ring,
            yPct: c.y + Math.sin(angle) * 0.105 * ring
          };
        }

        nodes.push({ ...m, isHub: false, sub: `${m.clusterLabel} • ${m.topic}` });
        links.push({ from: hubId, to: m.id, clusterKey: c.key });
      });
    }

    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        const wordsA = new Set(tokenize(`${a.title} ${a.summary}`).filter((w) => w.length >= 4));
        const wordsB = new Set(tokenize(`${b.title} ${b.summary}`).filter((w) => w.length >= 4));
        if ([...wordsA].some((w) => wordsB.has(w))) {
          links.push({ from: a.id, to: b.id, clusterKey: a.clusterKey, cross: true });
        }
      }
    }

    return { nodes, links };
  }

  function renderNeuroLinksOnly(links) {
    if (!els.neuroCanvas || !els.neuroLinksSvg) return;
    const { spaceW: w, spaceH: h } = getNeuroSpaceMetrics();

    els.neuroLinksSvg.innerHTML = links
      .map((lnk) => {
        const p1 = neuroOrbPositions[lnk.from];
        const p2 = neuroOrbPositions[lnk.to];
        if (!p1 || !p2) return "";
        const x1 = p1.xPct * w;
        const y1 = p1.yPct * h;
        const x2 = p2.xPct * w;
        const y2 = p2.yPct * h;
        const midX = (x1 + x2) / 2;
        const isActive = selectedInspectorId === lnk.from || selectedInspectorId === lnk.to;
        return `<path class="neuro-synapse ${isActive ? "active" : ""}" d="M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}"></path>`;
      })
      .join("");
  }

  function renderVaultEntries() {
    renderVaultCategoryFilters();
    if (!els.neuroNodesLayer || !els.neuroCanvas) return;
    const { nodes, links } = buildNeuroGraphItems();

    if (!nodes.length) {
      els.neuroLinksSvg.innerHTML = "";
      els.neuroNodesLayer.innerHTML = `<div class="h-full flex items-center justify-center text-xs text-slate-400 p-4 text-center">No matching nodes in your private databank yet. Chat with Aoi or add facts in Settings.</div>`;
      return;
    }

    const { spaceW: w, spaceH: h } = getNeuroSpaceMetrics();
    els.neuroNodesLayer.innerHTML = nodes
      .map((node) => {
        const pos = neuroOrbPositions[node.id] || { xPct: 0.5, yPct: 0.5 };
        return `
        <div
          data-neuron-id="${node.id}"
          class="neuron-node ${node.isHub ? "hub-node" : ""}"
          style="left: ${pos.xPct * w}px; top: ${pos.yPct * h}px; border-top-color: ${node.color};"
          title="${escapeHtml(node.title)}"
        >
          <div class="neuron-header">
            <span class="flex items-center gap-1.5 min-w-0">
              <span class="neuron-icon">${node.icon}</span>
              <span class="truncate">${escapeHtml(node.isHub ? "BRANCH" : node.badge)}</span>
            </span>
            <span class="text-[9px] text-slate-400">⋮⋮</span>
          </div>
          <div class="neuron-body">
            <div class="neuron-label">${escapeHtml(node.title)}</div>
            <div class="neuron-sub">${escapeHtml(node.sub || "")}</div>
          </div>
        </div>
      `;
      })
      .join("");

    renderNeuroLinksOnly(links);
    applyNeuroViewportTransform();
  }

  function openEntrySummaryInspector(entryId) {
    const { nodes, links } = buildNeuroGraphItems();
    const found = nodes.find((x) => x.id === entryId);
    if (!found) return;
    selectedInspectorId = found.id;
    els.inspectorBadge.textContent = found.isHub ? "Neural Branch" : found.badge;
    els.inspectorClusterTag.textContent = found.clusterLabel;
    els.inspectorTitle.textContent = found.title;
    els.inspectorMeta.textContent = found.isHub
      ? `Branch Node • ${found.sub}`
      : `Branch: ${found.clusterLabel} • Recorded: ${found.date} ${found.time}${found.url ? ` • ${found.url}` : ""}`;
    els.inspectorSummaryText.textContent = found.summary;
    els.inspectorUsageNote.textContent = `Neuro Link: ${found.usage}`;

    if (els.inspectorRenameBranchBtn) {
      els.inspectorRenameBranchBtn.classList.toggle("hidden", !found.isHub);
      els.inspectorRenameBranchBtn.dataset.branchKey = found.branchKey || "";
    }

    if (els.inspectorDeleteBtn) {
      els.inspectorDeleteBtn.classList.toggle("hidden", !!found.isHub);
      els.inspectorDeleteBtn.dataset.deleteId = found.id;
      els.inspectorDeleteBtn.dataset.sourceType = found.sourceType || "";
    }

    if (!found.isHub && els.inspectorBranchSelect && els.applyBranchReassignBtn && els.inspectorBranchReassignRow) {
      const allBranches = getAllBranchesMeta();
      els.inspectorBranchSelect.innerHTML = allBranches
        .map((b) => `<option value="${escapeHtml(b.key)}" ${b.key === found.clusterKey ? "selected" : ""}>${escapeHtml(b.title)}</option>`)
        .join("");
      els.applyBranchReassignBtn.dataset.targetItemId = found.id;
      els.inspectorBranchReassignRow.classList.remove("hidden");
    } else if (els.inspectorBranchReassignRow) {
      els.inspectorBranchReassignRow.classList.add("hidden");
    }

    els.vaultSummaryInspector.classList.remove("hidden");
    renderNeuroLinksOnly(links);
  }

  function openModal(modalEl) {
    if (modalEl) modalEl.classList.add("open");
  }

  function closeModal(modalEl) {
    if (modalEl) modalEl.classList.remove("open");
  }

  function openVaultModalFresh() {
    selectedInspectorId = null;
    if (els.vaultSummaryInspector) els.vaultSummaryInspector.classList.add("hidden");
    if (els.neuralBranchEditor) els.neuralBranchEditor.classList.add("hidden");
    openModal(els.vaultModal);
    requestAnimationFrame(() => renderVaultEntries());
  }

  /* ====================================================================
     9. EVENT LISTENERS
     ==================================================================== */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      for (const m of [els.infoDialogModal, els.teachModal, els.vaultModal, els.settingsModal]) {
        if (m && m.classList.contains("open")) {
          closeModal(m);
          break;
        }
      }
    }
  });

  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      const target = document.getElementById(closeBtn.getAttribute("data-close-modal"));
      if (target) closeModal(target);
      return;
    }

    const quickBtn = e.target.closest(".quick-btn");
    if (quickBtn) {
      const prompt = quickBtn.getAttribute("data-quick");
      if (prompt) handleSendMessage(prompt);
      return;
    }

    const recChip = e.target.closest(".rec-branch-chip");
    if (recChip && els.neuralBranchNameInput) {
      els.neuralBranchNameInput.value = recChip.getAttribute("data-rec-branch") || "";
      els.neuralBranchNameInput.focus();
      return;
    }

    const vaultCatBtn = e.target.closest(".vault-cat-btn");
    if (vaultCatBtn) {
      activeVaultCategory = vaultCatBtn.getAttribute("data-vault-cat") || "all";
      renderVaultEntries();
      return;
    }

    const tabBtn = e.target.closest("#settingsTabs .tab-btn");
    if (tabBtn && els.settingsTabs) {
      const targetId = tabBtn.dataset.tab;
      els.settingsTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === tabBtn));
      document.querySelectorAll("#settingsModal .tab-panel").forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });
      return;
    }

    const delRuleBtn = e.target.closest("[data-delete-rule]");
    if (delRuleBtn) {
      const id = delRuleBtn.getAttribute("data-delete-rule");
      state.customRules = state.customRules.filter((r) => r.id !== id);
      renderCustomRules();
      saveState();
      return;
    }

    const delFactBtn = e.target.closest("[data-remove-fact-id]");
    if (delFactBtn) {
      const factId = delFactBtn.getAttribute("data-remove-fact-id");
      state.memories = state.memories.filter((m) => m.id !== factId);
      renderSettingsFactsList();
      renderCharacterUI();
      saveState();
      showBanner("Removed saved fact.");
    }
  });

  if (els.openVaultBtn) els.openVaultBtn.addEventListener("click", openVaultModalFresh);
  if (els.frontOpenVaultBtn) els.frontOpenVaultBtn.addEventListener("click", openVaultModalFresh);
  if (els.openVaultFromSettingsBtn) {
    els.openVaultFromSettingsBtn.addEventListener("click", () => {
      closeModal(els.settingsModal);
      openVaultModalFresh();
    });
  }

  if (els.openTeachBtn) {
    els.openTeachBtn.addEventListener("click", () => {
      renderCustomRules();
      openModal(els.teachModal);
    });
  }

  if (els.openSettingsBtn) {
    els.openSettingsBtn.addEventListener("click", () => {
      applySettingsToDOM();
      openModal(els.settingsModal);
    });
  }

  if (els.themeToggleBtn) {
    els.themeToggleBtn.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applySettingsToDOM();
      saveState();
    });
  }

  if (els.dismissBannerBtn) {
    els.dismissBannerBtn.addEventListener("click", () => {
      els.statusBanner?.classList.add("hidden");
    });
  }

  [els.teachModal, els.vaultModal, els.settingsModal, els.infoDialogModal].forEach((modal) => {
    if (!modal) return;
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  if (els.chatForm) {
    els.chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!els.messageInput) return;
      const val = els.messageInput.value;
      els.messageInput.value = "";
      els.messageInput.style.height = "auto";
      handleSendMessage(val);
    });
  }

  if (els.messageInput) {
    els.messageInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        const val = els.messageInput.value;
        els.messageInput.value = "";
        els.messageInput.style.height = "auto";
        handleSendMessage(val);
      }
    });

    els.messageInput.addEventListener("input", () => {
      els.messageInput.style.height = "auto";
      els.messageInput.style.height = Math.min(els.messageInput.scrollHeight, 128) + "px";
    });
  }

  if (els.teachForm) {
    els.teachForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const trigger = els.teachTriggerInput.value.trim().toLowerCase();
      const reply = els.teachReplyInput.value.trim();
      if (!trigger || !reply) return;
      const stamp = nowStamp();
      state.customRules.unshift({ id: createId(), category: "rule", trigger, reply, topic: "Custom Q&A", date: stamp.date, time: stamp.time, ts: stamp.ts });
      els.teachTriggerInput.value = "";
      els.teachReplyInput.value = "";
      renderCustomRules();
      saveState();
      showBanner(`Saved custom rule for "${trigger}"!`);
    });
  }

  if (els.addNeuralBranchBtn) {
    els.addNeuralBranchBtn.addEventListener("click", () => {
      editingBranchKey = null;
      els.branchEditorHeading.textContent = "Create New Neural Branch";
      els.neuralBranchNameInput.value = "";
      els.neuralBranchEditor.classList.remove("hidden");
      els.neuralBranchNameInput.focus();
    });
  }

  if (els.closeBranchEditorBtn) {
    els.closeBranchEditorBtn.addEventListener("click", () => {
      editingBranchKey = null;
      els.neuralBranchEditor.classList.add("hidden");
    });
  }

  if (els.saveNeuralBranchBtn) {
    els.saveNeuralBranchBtn.addEventListener("click", () => {
      const rawTitle = (els.neuralBranchNameInput.value || "").trim();
      if (!rawTitle) return;

      if (editingBranchKey) {
        const baseMatch = BASE_BRANCHES.find((b) => b.key === editingBranchKey);
        const customIdx = state.customBranches.findIndex((b) => b.key === editingBranchKey);
        if (customIdx >= 0) {
          state.customBranches[customIdx].title = rawTitle;
        } else if (baseMatch) {
          state.customBranches.push({ key: baseMatch.key, title: rawTitle, icon: baseMatch.icon, color: baseMatch.color, x: baseMatch.x, y: baseMatch.y });
        }
        saveState();
        editingBranchKey = null;
        els.neuralBranchEditor.classList.add("hidden");
        renderVaultEntries();
        if (selectedInspectorId && selectedInspectorId.startsWith("hub_")) openEntrySummaryInspector(selectedInspectorId);
        showBanner(`Renamed neural branch to "${rawTitle}".`);
        return;
      }

      const slug = "branch_" + rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") + "_" + Date.now().toString(36).slice(-3);
      const palette = ["#f59e0b", "#06b6d4", "#f43f5e", "#84cc16"];
      state.customBranches.push({
        key: slug,
        title: rawTitle,
        icon: "🧠",
        color: palette[state.customBranches.length % palette.length],
        x: 0.42 + (state.customBranches.length % 3) * 0.12,
        y: 0.52
      });
      saveState();
      els.neuralBranchEditor.classList.add("hidden");
      renderVaultEntries();
      showBanner(`Added neural branch "${rawTitle}"!`);
    });
  }

  if (els.inspectorRenameBranchBtn) {
    els.inspectorRenameBranchBtn.addEventListener("click", () => {
      const bKey = els.inspectorRenameBranchBtn.dataset.branchKey;
      if (!bKey) return;
      const currentBranch = getAllBranchesMeta().find((b) => b.key === bKey);
      editingBranchKey = bKey;
      els.branchEditorHeading.textContent = `Rename Neural Branch (${currentBranch ? currentBranch.title : bKey})`;
      els.neuralBranchNameInput.value = currentBranch ? currentBranch.title : "";
      els.neuralBranchEditor.classList.remove("hidden");
      els.neuralBranchNameInput.focus();
    });
  }

  if (els.applyBranchReassignBtn) {
    els.applyBranchReassignBtn.addEventListener("click", () => {
      const itemId = els.applyBranchReassignBtn.dataset.targetItemId;
      const newBranchKey = els.inspectorBranchSelect.value;
      if (!itemId || !newBranchKey) return;
      state.branchOverrides[itemId] = newBranchKey;
      delete neuroOrbPositions[itemId];
      saveState();
      renderVaultEntries();
      openEntrySummaryInspector(itemId);
      const chosenBranch = getAllBranchesMeta().find((b) => b.key === newBranchKey);
      showBanner(`Moved neuron to "${chosenBranch ? chosenBranch.title : newBranchKey}".`);
    });
  }

  if (els.resetNeuroLayoutBtn) {
    els.resetNeuroLayoutBtn.addEventListener("click", () => {
      Object.keys(neuroOrbPositions).forEach((k) => delete neuroOrbPositions[k]);
      neuroView.scale = 1;
      neuroView.panX = 0;
      neuroView.panY = 0;
      renderVaultEntries();
    });
  }

  if (els.zoomInBtn) els.zoomInBtn.addEventListener("click", () => setNeuroZoom(neuroView.scale + 0.15));
  if (els.zoomOutBtn) els.zoomOutBtn.addEventListener("click", () => setNeuroZoom(neuroView.scale - 0.15));
  if (els.zoomResetBtn) {
    els.zoomResetBtn.addEventListener("click", () => {
      neuroView.scale = 1;
      neuroView.panX = 0;
      neuroView.panY = 0;
      applyNeuroViewportTransform();
    });
  }

  if (els.neuroCanvas) {
    els.neuroCanvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const step = 36;
        if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          neuroView.panX -= Math.sign(dx || 1) * step;
        } else {
          neuroView.panY -= Math.sign(e.deltaY || 1) * step;
        }
        applyNeuroViewportTransform();
      },
      { passive: false }
    );
  }

  if (els.vaultSearchInput) els.vaultSearchInput.addEventListener("input", renderVaultEntries);

  if (els.closeInspectorBtn) {
    els.closeInspectorBtn.addEventListener("click", () => {
      selectedInspectorId = null;
      els.vaultSummaryInspector.classList.add("hidden");
      const { links } = buildNeuroGraphItems();
      renderNeuroLinksOnly(links);
    });
  }

  if (els.inspectorDeleteBtn) {
    els.inspectorDeleteBtn.addEventListener("click", () => {
      const id = els.inspectorDeleteBtn.dataset.deleteId;
      const src = els.inspectorDeleteBtn.dataset.sourceType;
      if (!id) return;
      if (src === "rule") state.customRules = state.customRules.filter((x) => x.id !== id);
      else if (src === "topic") state.topicLogs = state.topicLogs.filter((x) => x.id !== id);
      else state.memories = state.memories.filter((x) => x.id !== id);
      delete neuroOrbPositions[id];
      if (state.branchOverrides) delete state.branchOverrides[id];
      selectedInspectorId = null;
      els.vaultSummaryInspector.classList.add("hidden");
      renderCharacterUI();
      renderVaultEntries();
      saveState();
    });
  }

  let draggingNeuron = null;
  let panningCanvas = null;

  if (els.neuroCanvas) {
    els.neuroCanvas.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".neuro-hud-bar")) return;
      const orb = e.target.closest("[data-neuron-id]");
      if (orb) {
        orb.setPointerCapture(e.pointerId);
        const id = orb.getAttribute("data-neuron-id");
        const { spaceW, spaceH } = getNeuroSpaceMetrics();
        const current = neuroOrbPositions[id] || { xPct: 0.5, yPct: 0.5 };
        draggingNeuron = {
          id,
          el: orb,
          startX: e.clientX,
          startY: e.clientY,
          origXPct: current.xPct,
          origYPct: current.yPct,
          width: spaceW,
          height: spaceH,
          scale: neuroView.scale || 1,
          moved: false
        };
        orb.classList.add("dragging");
        return;
      }

      els.neuroCanvas.setPointerCapture(e.pointerId);
      els.neuroCanvas.classList.add("panning");
      panningCanvas = { startX: e.clientX, startY: e.clientY, origPanX: neuroView.panX, origPanY: neuroView.panY };
    });

    els.neuroCanvas.addEventListener("pointermove", (e) => {
      if (draggingNeuron) {
        const dx = (e.clientX - draggingNeuron.startX) / draggingNeuron.scale;
        const dy = (e.clientY - draggingNeuron.startY) / draggingNeuron.scale;
        if (Math.hypot(dx, dy) > 4) draggingNeuron.moved = true;

        const nextXPct = draggingNeuron.origXPct + dx / draggingNeuron.width;
        const nextYPct = draggingNeuron.origYPct + dy / draggingNeuron.height;
        neuroOrbPositions[draggingNeuron.id] = { xPct: nextXPct, yPct: nextYPct };

        draggingNeuron.el.style.left = `${nextXPct * draggingNeuron.width}px`;
        draggingNeuron.el.style.top = `${nextYPct * draggingNeuron.height}px`;

        const { links } = buildNeuroGraphItems();
        renderNeuroLinksOnly(links);
        return;
      }

      if (panningCanvas) {
        neuroView.panX = panningCanvas.origPanX + (e.clientX - panningCanvas.startX);
        neuroView.panY = panningCanvas.origPanY + (e.clientY - panningCanvas.startY);
        applyNeuroViewportTransform();
      }
    });

    const finishPointerGesture = () => {
      if (draggingNeuron) {
        const wasClick = !draggingNeuron.moved;
        const targetId = draggingNeuron.id;
        draggingNeuron.el.classList.remove("dragging");
        draggingNeuron = null;
        if (wasClick) openEntrySummaryInspector(targetId);
      }
      if (panningCanvas) {
        panningCanvas = null;
        els.neuroCanvas?.classList.remove("panning");
      }
    };

    els.neuroCanvas.addEventListener("pointerup", finishPointerGesture);
    els.neuroCanvas.addEventListener("pointercancel", finishPointerGesture);
  }

  window.addEventListener("resize", () => {
    if (els.vaultModal?.classList.contains("open")) renderVaultEntries();
  });

  // Settings Controls
  const toggleBindings = [
    [els.settingHideScrollbars, "hideScrollbars", true],
    [els.settingAutoScroll, "autoScroll", false],
    [els.settingCompactChat, "compactChat", true],
    [els.settingShowIntents, "showIntents", false]
  ];
  toggleBindings.forEach(([input, key, reapply]) => {
    if (!input) return;
    input.addEventListener("change", () => {
      state.settings[key] = input.checked;
      if (reapply) applySettingsToDOM();
      else if (key === "showIntents") renderAllMessages();
      saveState();
    });
  });

  if (els.settingFontSize) {
    els.settingFontSize.addEventListener("change", () => {
      state.settings.fontSize = els.settingFontSize.value;
      applySettingsToDOM();
      saveState();
    });
  }
  const personaGridEl = document.getElementById("personaGrid");
  if (personaGridEl) {
    personaGridEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-persona]");
      if (btn) setPersona(btn.dataset.persona, true);
    });
  }
  const quickPersonaEl = document.getElementById("quickPersonaSelect");
  if (quickPersonaEl) {
    quickPersonaEl.addEventListener("change", () => setPersona(quickPersonaEl.value, true));
  }
  if (els.settingTypingSpeed) {
    els.settingTypingSpeed.addEventListener("change", () => {
      state.settings.typingSpeed = els.settingTypingSpeed.value;
      saveState();
    });
  }
  if (els.settingMemoryCallbacks) {
    els.settingMemoryCallbacks.addEventListener("change", () => {
      state.settings.memoryCallbacks = els.settingMemoryCallbacks.checked;
      saveState();
    });
  }
  if (els.settingWebLookup) {
    els.settingWebLookup.addEventListener("change", () => {
      state.settings.webLookup = els.settingWebLookup.checked;
      renderCharacterUI();
      saveState();
    });
  }
  if (els.settingContextSpan) {
    els.settingContextSpan.addEventListener("change", () => {
      state.settings.contextSpan = Number(els.settingContextSpan.value) || 30;
      renderAllMessages();
      saveState();
    });
  }

  const AI_PRESETS = {
    ollama: { endpoint: "http://localhost:11434/v1/chat/completions", model: "llama3.2" },
    lmstudio: { endpoint: "http://localhost:1234/v1/chat/completions", model: "local-model" },
    openrouter: { endpoint: "https://openrouter.ai/api/v1/chat/completions", model: "openai/gpt-4o-mini" },
    openai: { endpoint: "https://api.openai.com/v1/chat/completions", model: "gpt-4o-mini" },
    groq: { endpoint: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.1-8b-instant" },
    custom: null
  };
  if (aiEls.enabled) {
    aiEls.enabled.addEventListener("change", () => {
      state.settings.aiEnabled = aiEls.enabled.checked;
      renderCharacterUI();
      saveState();
    });
  }
  if (aiEls.preset) {
    aiEls.preset.addEventListener("change", () => {
      state.settings.aiPreset = aiEls.preset.value;
      const p = AI_PRESETS[aiEls.preset.value];
      if (p) {
        state.settings.aiEndpoint = p.endpoint;
        state.settings.aiModel = p.model;
        aiEls.endpoint.value = p.endpoint;
        aiEls.model.value = p.model;
      }
      saveState();
    });
  }
  [[aiEls.endpoint, "aiEndpoint"], [aiEls.model, "aiModel"], [aiEls.key, "aiKey"]].forEach(([input, key]) => {
    if (!input) return;
    input.addEventListener("change", () => {
      state.settings[key] = input.value.trim();
      if (key !== "aiKey" && aiEls.preset) {
        state.settings.aiPreset = "custom";
        aiEls.preset.value = "custom";
      }
      saveState();
    });
  });
  if (aiEls.testBtn) {
    aiEls.testBtn.addEventListener("click", async () => {
      if (!state.settings.aiEndpoint || !state.settings.aiModel) {
        if (aiEls.status) aiEls.status.textContent = "Add an endpoint and a model name first.";
        return;
      }
      if (aiEls.status) aiEls.status.textContent = "Testing connection...";
      try {
        const reply = await callAI();
        if (aiEls.status) aiEls.status.textContent = "Connected! Sample reply: " + trimToSentences(reply, 120);
      } catch (err) {
        if (aiEls.status) aiEls.status.textContent = "Could not connect (" + (err && err.message ? err.message : "error") + "). Check the endpoint, model, key and that the server allows browser (CORS) requests.";
      }
    });
  }

  const linkServerInput = document.getElementById("settingLinkServer");
  if (linkServerInput) {
    linkServerInput.addEventListener("change", () => {
      state.settings.linkServer = linkServerInput.value.trim();
      linkServerCache = null;
      saveState();
    });
  }
  const linkTokenInput = document.getElementById("settingLinkToken");
  if (linkTokenInput) {
    linkTokenInput.addEventListener("change", () => {
      state.settings.linkToken = linkTokenInput.value.trim();
      saveState();
    });
  }
  const linkFallbackInput = document.getElementById("settingLinkFallback");
  if (linkFallbackInput) {
    linkFallbackInput.addEventListener("change", () => {
      state.settings.linkFallback = linkFallbackInput.checked;
      saveState();
    });
  }
  const linkAutoInput = document.getElementById("settingLinkAutoRead");
  if (linkAutoInput) {
    linkAutoInput.addEventListener("change", () => {
      state.settings.linkAutoRead = linkAutoInput.checked;
      saveState();
    });
  }
  const testLinkBtn = document.getElementById("testLinkServerBtn");
  if (testLinkBtn && LB) {
    testLinkBtn.addEventListener("click", async () => {
      const status = document.getElementById("linkServerStatus");
      if (status) status.textContent = "Looking for the helper...";
      linkServerCache = null;
      const base = await resolveLinkServer(true);
      if (base) saveState();
      if (status) {
        status.textContent = base
          ? `Connected! Link Mind helper found at ${base}.`
          : useFallback()
            ? "No helper found, which is fine: I will read links through the public reader instead."
            : "Helper not found. In Aoi's folder run: npm install, then npm start, and open http://localhost:8787.";
      }
    });
  }
  const linkLibraryEl = document.getElementById("linkLibraryList");
  if (linkLibraryEl) {
    linkLibraryEl.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-link-act]");
      if (!btn) return;
      const id = btn.dataset.linkId;
      const meta = (state.links || []).find((l) => l.id === id);
      if (btn.dataset.linkAct === "forget") forgetLink(id);
      else if (btn.dataset.linkAct === "use" && meta) {
        state.activeLinkId = id;
        saveState();
        renderLinkUI();
        showBanner(`Now chatting about: ${meta.title}`);
      } else if (btn.dataset.linkAct === "refresh" && meta) {
        btn.textContent = "...";
        try {
          await openLink(meta.url, { refresh: true });
          showBanner(`Re-read: ${meta.title}`);
        } catch (err) {
          showBanner(err && err.message ? err.message : "Could not refresh that link.");
        }
        renderLinkUI();
      }
    });
  }
  const clearLinksBtn = document.getElementById("clearLinksBtn");
  if (clearLinksBtn) {
    clearLinksBtn.addEventListener("click", () => {
      (state.links || []).slice().forEach((l) => forgetLink(l.id));
      showBanner("Forgot all links.");
    });
  }
  const linkChipEl = document.getElementById("linkChip");
  if (linkChipEl) {
    linkChipEl.addEventListener("click", (e) => {
      const ask = e.target.closest("[data-link-ask]");
      if (ask) handleSendMessage(ask.dataset.linkAsk);
      if (e.target.closest("#linkChipClose")) {
        state.activeLinkId = null;
        saveState();
        renderLinkUI();
      }
    });
  }

  if (els.learnWebLinkBtn && els.webLinkInput) {
    els.learnWebLinkBtn.addEventListener("click", async () => {
      const url = els.webLinkInput.value.trim();
      if (els.webLinkStatus) els.webLinkStatus.textContent = "Reading link...";
      const res = await learnFromWebUrl(url);
      if (!res.ok) {
        if (els.webLinkStatus) els.webLinkStatus.textContent = res.message;
        return;
      }
      els.webLinkInput.value = "";
      if (els.webLinkStatus) els.webLinkStatus.textContent = `Saved "${res.title}" to Memory Vault.`;
      showBanner(`Aoi learned from link: ${res.title}`);
    });
  }

  if (els.learnVideoLinkBtn && els.videoLinkInput && els.videoNotesInput) {
    els.learnVideoLinkBtn.addEventListener("click", async () => {
      const url = els.videoLinkInput.value.trim();
      const notes = els.videoNotesInput.value.trim();
      if (els.videoLinkStatus) els.videoLinkStatus.textContent = "Saving video memory...";
      const res = await learnFromVideoUrl(url, notes);
      if (!res.ok) {
        if (els.videoLinkStatus) els.videoLinkStatus.textContent = res.message;
        return;
      }
      els.videoLinkInput.value = "";
      els.videoNotesInput.value = "";
      if (els.videoLinkStatus) els.videoLinkStatus.textContent = `Saved video "${res.title}" to Memory Vault.`;
      showBanner(`Aoi saved video memory: ${res.title}`);
    });
  }

  if (els.addFactBtn && els.manualFactInput) {
    els.addFactBtn.addEventListener("click", () => {
      const fact = els.manualFactInput.value.trim();
      if (!fact) return;
      addMemoryEntry({ category: "fact", title: fact.slice(0, 50), summary: fact, topic: "Manual Fact" });
      els.manualFactInput.value = "";
      renderSettingsFactsList();
      renderCharacterUI();
      saveState();
      showBanner("Added fact to Aoi's Memory Vault!");
    });
  }

  if (els.exportBrainBtn) {
    els.exportBrainBtn.addEventListener("click", () => {
      const exportable = { ...state, settings: { ...state.settings, aiKey: "", linkToken: "" } };
      const blob = new Blob([JSON.stringify(exportable, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `aoi-brain-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  if (els.importBrainBtn && els.importBrainFileInput) {
    els.importBrainBtn.addEventListener("click", () => els.importBrainFileInput.click());
  }

  if (els.importBrainFileInput) {
    els.importBrainFileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        state = {
          ...cloneObj(defaultState),
          ...parsed,
          settings: { ...cloneObj(defaultState.settings), ...(parsed.settings || {}) },
          profile: { ...cloneObj(defaultState.profile), ...(parsed.profile || {}) }
        };
        saveState();
        applySettingsToDOM();
        renderCharacterUI();
        renderAllMessages();
        showBanner("Imported Aoi brain backup!");
      } catch {
        await showDialog("Import Failed", "Could not read that JSON backup file.");
      } finally {
        els.importBrainFileInput.value = "";
      }
    });
  }

  if (els.clearChatBtn) {
    els.clearChatBtn.addEventListener("click", async () => {
      const ok = await showDialog("Clear Chat History", "Remove current chat messages while keeping saved memories and rules?", true);
      if (!ok) return;
      state.messages = [
        {
          sender: "aoi",
          text: "Chat history cleared! Your memories and custom rules are still safe.",
          intent: "reset_chat",
          expression: "happy",
          variantId: "happy_cheer",
          time: nowStamp().time
        }
      ];
      saveState();
      renderAllMessages();
      closeModal(els.settingsModal);
    });
  }

  if (els.resetAllDataBtn) {
    els.resetAllDataBtn.addEventListener("click", async () => {
      const ok = await showDialog("Reset Everything", "Erase all messages, memories, links, topics, and custom rules?", true);
      if (!ok) return;
      safeStorageRemove(STORAGE_KEY);
      state = loadState();
      applySettingsToDOM();
      renderCharacterUI();
      renderAllMessages();
      closeModal(els.settingsModal);
    });
  }

  // Alive behaviour: listening lean while typing, dozing when idle
  if (els.messageInput) {
    let listenTimer = null;
    els.messageInput.addEventListener("input", () => {
      els.portraitContainer.classList.add("listening");
      clearTimeout(listenTimer);
      listenTimer = setTimeout(() => els.portraitContainer.classList.remove("listening"), 1400);
    });
  }

  let lastActivity = Date.now();
  let idleSleeping = false;
  function markActivity() {
    lastActivity = Date.now();
    if (!idleSleeping) return;
    idleSleeping = false;
    setMood("surprised", "Oh! You're back 😮");
    setTimeout(() => {
      if (!idleSleeping && state.expression === "surprised") setMood("happy");
    }, 1600);
  }
  ["keydown", "pointerdown", "touchstart"].forEach((evt) => window.addEventListener(evt, markActivity, { passive: true }));
  setInterval(() => {
    if (!idleSleeping && Date.now() - lastActivity > 90000 && state.expression !== "sleepy") {
      idleSleeping = true;
      setMood("sleepy", "Dozing 💤");
    }
  }, 10000);
  if (state.expression === "sleepy") setMood("happy");

  // Boot
  state.messages = state.messages.filter((m) => !m.pending);
  applySettingsToDOM();
  renderLinkUI();
  renderCharacterUI();
  renderAllMessages();
  saveState();
})();
