/* ==========================================================================
   Textrofy Text Repeater — Upgraded A-to-Z Pro Engine (v5.0)
   Brand: Textrofy | Creator: Jeetu Maurya | Support: textrofysupport@gmail.com
   ========================================================================== */

(function () {
  "use strict";

  // ---------- 1. Light / Dark Theme Persistence ----------
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("textrofy_theme") || "light";
  root.setAttribute("data-theme", savedTheme);

  const themeToggleBtn = document.getElementById("themeToggleBtn");
  function updateThemeIcon() {
    if (!themeToggleBtn) return;
    const isDark = root.getAttribute("data-theme") === "dark";
    themeToggleBtn.innerHTML = isDark ? "☀️" : "🌙";
    themeToggleBtn.setAttribute("aria-label", isDark ? "Switch to Light Mode" : "Switch to Dark Mode");
  }
  updateThemeIcon();

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("textrofy_theme", next);
      updateThemeIcon();
      showToast(next === "dark" ? "Dark Mode Activated" : "Light Mode Activated");
    });
  }

  // ---------- 2. Toast & Clipboard Utilities ----------
  let toastTimer = null;
  window.showToast = function (msg) {
    let toast = document.getElementById("globalToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "globalToast";
      toast.className = "toast-msg";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  };

  window.copyToClipboard = async function (text, label = "Copied to clipboard!") {
    if (!text) {
      showToast("Nothing to copy yet!");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(label);
    }
  };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[m]));
  }

  // ---------- 3. Dock & Tab Navigation ----------
  const dockButtons = document.querySelectorAll("[data-tab-target]");
  const tabPanels = document.querySelectorAll(".tab-panel");

  window.switchTab = function (targetId) {
    if (!tabPanels.length) return;
    tabPanels.forEach((p) => p.classList.toggle("active", p.id === targetId));
    dockButtons.forEach((b) => {
      if (b.dataset.tabTarget) {
        b.classList.toggle("active", b.dataset.tabTarget === targetId);
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  dockButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const target = btn.dataset.tabTarget;
      if (target && document.getElementById(target)) {
        e.preventDefault();
        switchTab(target);
      }
    });
  });

  if (window.location.hash && tabPanels.length) {
    const hashMap = {
      "#repeater": "tab-repeater",
      "#fancy": "tab-fancy",
      "#blank": "tab-tools",
      "#tools": "tab-tools",
      "#guide": "tab-guide",
      "#contact": "tab-contact",
    };
    const match = hashMap[window.location.hash.toLowerCase()];
    if (match) switchTab(match);
  }

  // ---------- 4. Unicode Font Engine (Gap-Safe, 20+ Styles) ----------
  const EXCEPTIONS_DOUBLE = { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" };
  const FONT_MAPS = {
    bold: { name: "Math Bold", up: 0x1D400, low: 0x1D41A, num: 0x1D7CE },
    italic: { name: "Math Italic", up: 0x1D434, low: 0x1D44E, fixLowH: true },
    boldItalic: { name: "Bold Italic", up: 0x1D468, low: 0x1D482 },
    script: { name: "Cursive Script", up: 0x1D4D0, low: 0x1D4EA },
    fraktur: { name: "Gothic Fraktur", up: 0x1D56C, low: 0x1D586 },
    double: { name: "Double-Struck", up: 0x1D538, low: 0x1D552, num: 0x1D7D8, exceptions: EXCEPTIONS_DOUBLE },
    sansBold: { name: "Sans-Serif Bold", up: 0x1D5D4, low: 0x1D5EE, num: 0x1D7EC },
    mono: { name: "Monospace", up: 0x1D670, low: 0x1D68A, num: 0x1D7F6 },
  };

  const CUSTOM_FONTS = [
    {
      id: "bubble",
      name: "Bubble Circled",
      convert: (s) =>
        [...s].map((c) => {
          const code = c.charCodeAt(0);
          if (code >= 65 && code <= 90) return String.fromCodePoint(0x24B6 + (code - 65));
          if (code >= 97 && code <= 122) return String.fromCodePoint(0x24D0 + (code - 97));
          if (code >= 49 && code <= 57) return String.fromCodePoint(0x2460 + (code - 49));
          if (code === 48) return "⓪";
          return c;
        }).join(""),
    },
    {
      id: "darkBubble",
      name: "Dark Circle Badges",
      convert: (s) =>
        [...s].map((c) => {
          const code = c.toUpperCase().charCodeAt(0);
          return code >= 65 && code <= 90 ? String.fromCodePoint(0x1F150 + (code - 65)) : c;
        }).join(""),
    },
    {
      id: "squares",
      name: "Squared Blocks",
      convert: (s) =>
        [...s].map((c) => {
          const code = c.toUpperCase().charCodeAt(0);
          return code >= 65 && code <= 90 ? String.fromCodePoint(0x1F130 + (code - 65)) : c;
        }).join(""),
    },
    {
      id: "smallCaps",
      name: "Tiny Small Caps",
      convert: (s) => {
        const map = { a:"ᴀ",b:"ʙ",c:"ᴄ",d:"ᴅ",e:"ᴇ",f:"ꜰ",g:"ɢ",h:"ʜ",i:"ɪ",j:"ᴊ",k:"ᴋ",l:"ʟ",m:"ᴍ",n:"ɴ",o:"ᴏ",p:"ᴘ",q:"ǫ",r:"ʀ",s:"s",t:"ᴛ",u:"ᴜ",v:"ᴠ",w:"ᴡ",x:"x",y:"ʏ",z:"ᴢ" };
        return [...s].map((c) => map[c.toLowerCase()] || c).join("");
      },
    },
    {
      id: "upsideDown",
      name: "Upside Down Flip",
      convert: (s) => {
        const map = { a:"ɐ",b:"q",c:"ɔ",d:"p",e:"ǝ",f:"ɟ",g:"ƃ",h:"ɥ",i:"ᴉ",j:"ɾ",k:"ʞ",l:"l",m:"ɯ",n:"u",o:"o",p:"d",q:"b",r:"ɹ",s:"s",t:"ʇ",u:"n",v:"ʌ",w:"ʍ",x:"x",y:"ʎ",z:"z",A:"∀",B:"𐐒",C:"Ɔ",D:"ᗡ",E:"Ǝ",F:"Ⅎ",G:"פ",H:"H",I:"I",J:"ſ",K:"ʞ",L:"˥",M:"W",N:"N",O:"O",P:"Ԁ",Q:"Q",R:"ᴚ",S:"S",T:"┴",U:"∩",V:"Λ",W:"M",X:"X",Y:"⅄",Z:"Z","?":"¿","!":"¡" };
        return [...s].reverse().map((c) => map[c] || c).join("");
      },
    },
    {
      id: "wide",
      name: "Vaporwave Fullwidth",
      convert: (s) =>
        [...s].map((c) => {
          const code = c.charCodeAt(0);
          if (code >= 33 && code <= 126) return String.fromCodePoint(code + 0xFEE0);
          if (code === 32) return "　";
          return c;
        }).join(""),
    },
    { id: "sparkleDecor", name: "Royal Sparkle Frame", convert: (s) => `✨ ★彡[ ${s} ]彡★ ✨` },
    { id: "crownDecor", name: "King / Crown Bio", convert: (s) => `♛ ꧁༒☬ ${s} ☬༒꧂ ♛` },
    { id: "wingDecor", name: "Winged Gamer Tag", convert: (s) => `꧁༺ ${s} ༻꧂` },
    { id: "slashStrike", name: "S̶t̶r̶i̶k̶e̶t̶h̶r̶o̶u̶g̶h̶", convert: (s) => [...s].map((c) => (c === " " ? " " : c + "\u0336")).join("") },
    { id: "underline", name: "U̲n̲d̲e̲r̲l̲i̲n̲e̲d̲", convert: (s) => [...s].map((c) => (c === " " ? " " : c + "\u0332")).join("") },
    { id: "dotted", name: "Dotted Style", convert: (s) => [...s].map((c) => (c === " " ? " " : c + "\u0307")).join("") },
  ];

  function convertToUnicodeFont(text, key) {
    const custom = CUSTOM_FONTS.find((f) => f.id === key);
    if (custom) return custom.convert(text);
    const map = FONT_MAPS[key];
    if (!map) return text;
    return [...text].map((ch) => {
      if (map.exceptions && map.exceptions[ch]) return map.exceptions[ch];
      if (map.fixLowH && ch === "h") return "ℎ";
      const c = ch.charCodeAt(0);
      if (c >= 65 && c <= 90 && map.up) return String.fromCodePoint(map.up + (c - 65));
      if (c >= 97 && c <= 122 && map.low) return String.fromCodePoint(map.low + (c - 97));
      if (c >= 48 && c <= 57 && map.num) return String.fromCodePoint(map.num + (c - 48));
      return ch;
    }).join("");
  }

  // ---------- 5. Pro Text Repeater Engine ----------
  const inputText = document.getElementById("repInputText");
  const mixerText = document.getElementById("repMixerText");
  const repeatCount = document.getElementById("repCount");
  const sepSelect = document.getElementById("repSeparator");
  const customSepWrap = document.getElementById("customSepWrap");
  const customSepInput = document.getElementById("repCustomSep");
  const prefixInput = document.getElementById("repPrefix");
  const suffixInput = document.getElementById("repSuffix");
  const transformSelect = document.getElementById("repTransform");
  const numberingSelect = document.getElementById("repNumbering");
  const chkReverseEach = document.getElementById("chkReverseEach");
  const chkShuffleWords = document.getElementById("chkShuffleWords");
  const chkTrimInput = document.getElementById("chkTrimInput");
  const chkAutoUpdate = document.getElementById("chkAutoUpdate");
  const chkRandomMix = document.getElementById("chkRandomMix");
  const outputBox = document.getElementById("repOutput");

  const statChars = document.getElementById("statChars");
  const statWords = document.getElementById("statWords");
  const statLines = document.getElementById("statLines");
  const statBytes = document.getElementById("statBytes");
  const chunkBar = document.getElementById("waChunkBar");
  const chunkInfo = document.getElementById("waChunkInfo");
  const chunkBtnsWrap = document.getElementById("waChunkBtns");

  const EMOJI_CYCLE = ["🔥", "✨", "❤️", "🎉", "⚡", "🌟", "🚀", "💎", "🥳", "🌈"];

  if (sepSelect && customSepWrap) {
    sepSelect.addEventListener("change", () => {
      customSepWrap.style.display = sepSelect.value === "custom" ? "block" : "none";
      if (chkAutoUpdate && chkAutoUpdate.checked) generateRepeatedText(false);
    });
  }

  function applyCaseTransform(str, mode) {
    switch (mode) {
      case "upper": return str.toUpperCase();
      case "lower": return str.toLowerCase();
      case "title": return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
      case "sentence": return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
      case "sponge": return [...str].map((ch, i) => (i % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase())).join("");
      case "bold": return convertToUnicodeFont(str, "bold");
      case "italic": return convertToUnicodeFont(str, "italic");
      case "script": return convertToUnicodeFont(str, "script");
      case "fraktur": return convertToUnicodeFont(str, "fraktur");
      case "smallCaps": return convertToUnicodeFont(str, "smallCaps");
      case "bubble": return convertToUnicodeFont(str, "bubble");
      case "upsideDown": return convertToUnicodeFont(str, "upsideDown");
      default: return str;
    }
  }

  function shuffleStringWords(str) {
    const words = str.split(/\s+/);
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
    return words.join(" ");
  }

  function toRoman(num) {
    if (num > 3999) return String(num);
    const lookup = [["M",1000],["CM",900],["D",500],["CD",400],["C",100],["XC",90],["L",50],["XL",40],["X",10],["IX",9],["V",5],["IV",4],["I",1]];
    let res = "";
    for (const [sym, val] of lookup) {
      while (num >= val) { res += sym; num -= val; }
    }
    return res;
  }

  function formatNumbering(index, style) {
    const n = index + 1;
    switch (style) {
      case "dot": return `${n}. `;
      case "paren": return `${n}) `;
      case "bracket": return `[${n}] `;
      case "pad": return `${String(n).padStart(2, "0")}. `;
      case "pad3": return `${String(n).padStart(3, "0")}. `;
      case "arrow": return `${n} ➜ `;
      case "roman": return `${toRoman(n)}. `;
      case "hash": return `#${n} `;
      default: return "";
    }
  }

  function getSeparatorValue() {
    if (!sepSelect) return "\n";
    switch (sepSelect.value) {
      case "newline": return "\n";
      case "doubleline": return "\n\n";
      case "space": return " ";
      case "comma": return ", ";
      case "pipe": return " | ";
      case "dot": return " • ";
      case "tab": return "\t";
      case "none": return "";
      case "custom": return customSepInput ? customSepInput.value : "";
      default: return "\n";
    }
  }

  function replaceDynamicTokens(str, i, nowDateStr, nowTimeStr) {
    const n = i + 1;
    return str
      .replace(/\{n\}/g, String(n))
      .replace(/\{N\}/g, String(n).padStart(2, "0"))
      .replace(/\{az\}/g, String.fromCharCode(65 + (i % 26)))
      .replace(/\{emoji\}/g, EMOJI_CYCLE[i % EMOJI_CYCLE.length])
      .replace(/\{date\}/g, nowDateStr)
      .replace(/\{time\}/g, nowTimeStr);
  }

  function updateStats(text) {
    if (!statChars) return;
    statChars.textContent = text.length.toLocaleString();
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    statWords.textContent = words.toLocaleString();
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
    statLines.textContent = lines.toLocaleString();
    const bytes = new Blob([text]).size;
    statBytes.textContent =
      bytes > 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` :
      bytes > 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${bytes} B`;

    // Dynamic WhatsApp 60K Chunk Splitter
    if (chunkBar && chunkInfo && chunkBtnsWrap) {
      if (text.length > 60000) {
        const parts = Math.ceil(text.length / 60000);
        chunkBar.style.display = "flex";
        chunkInfo.textContent = `Large Output (${text.length.toLocaleString()} chars) — Split into ${parts} WhatsApp-safe parts:`;
        const maxButtons = Math.min(parts, 6);
        let btnsHtml = "";
        for (let p = 0; p < maxButtons; p++) {
          btnsHtml += `<button type="button" class="btn-3d btn-3d-cyan btn-3d-sm" onclick="copyChunkPart(${p})">Part ${p + 1}</button>`;
        }
        chunkBtnsWrap.innerHTML = btnsHtml;
      } else {
        chunkBar.style.display = "none";
      }
    }
  }

  window.copyChunkPart = function (partIndex) {
    if (!outputBox || !outputBox.value) return;
    const size = 60000;
    const chunk = outputBox.value.slice(partIndex * size, (partIndex + 1) * size);
    if (!chunk) return showToast("No text in this part!");
    copyToClipboard(chunk, `Copied Part ${partIndex + 1} (60K WhatsApp-safe limit)!`);
  };

  window.insertVarToken = function (token) {
    if (!inputText) return;
    const start = inputText.selectionStart || inputText.value.length;
    const val = inputText.value;
    inputText.value = val.slice(0, start) + token + val.slice(start);
    inputText.focus();
    if (chkAutoUpdate && chkAutoUpdate.checked) generateRepeatedText(false);
  };

  window.generateRepeatedText = function (saveHistory = true) {
    if (!inputText || !outputBox) return;
    let rawA = inputText.value;
    let rawB = mixerText ? mixerText.value : "";
    if (chkTrimInput && chkTrimInput.checked) {
      rawA = rawA.trim();
      rawB = rawB.trim();
    }

    if (!rawA) {
      outputBox.value = "";
      updateStats("");
      if (saveHistory) showToast("Please enter text first!");
      return;
    }

    let count = parseInt(repeatCount.value, 10);
    if (isNaN(count) || count < 1) count = 1;
    if (count > 50000) {
      count = 50000;
      repeatCount.value = 50000;
      showToast("Max limit capped at 50,000 repeats for browser smoothness!");
    }

    const sep = getSeparatorValue();
    const prefix = prefixInput ? prefixInput.value : "";
    const suffix = suffixInput ? suffixInput.value : "";
    const mode = transformSelect ? transformSelect.value : "none";
    const numStyle = numberingSelect ? numberingSelect.value : "none";
    const revEach = chkReverseEach && chkReverseEach.checked;
    const shufWords = chkShuffleWords && chkShuffleWords.checked;
    const randMix = chkRandomMix && chkRandomMix.checked;
    const hasMixer = rawB.length > 0;

    const now = new Date();
    const nowDateStr = now.toLocaleDateString();
    const nowTimeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const chunks = new Array(count);
    for (let i = 0; i < count; i++) {
      let useB = false;
      if (hasMixer) {
        useB = randMix ? Math.random() < 0.5 : i % 2 === 1;
      }
      let item = useB ? rawB : rawA;
      item = replaceDynamicTokens(item, i, nowDateStr, nowTimeStr);
      if (shufWords) item = shuffleStringWords(item);
      if (revEach) item = [...item].reverse().join("");
      item = applyCaseTransform(item, mode);
      const numPrefix = formatNumbering(i, numStyle);
      chunks[i] = `${numPrefix}${prefix}${item}${suffix}`;
    }

    const finalResult = chunks.join(sep);
    outputBox.value = finalResult;
    updateStats(finalResult);

    if (saveHistory) {
      saveToHistory(rawA, count);
      showToast(`Generated ${count.toLocaleString()} repeats!`);
    }
  };

  [inputText, mixerText, repeatCount, prefixInput, suffixInput, customSepInput, transformSelect, numberingSelect, chkReverseEach, chkShuffleWords, chkTrimInput, chkRandomMix].forEach((el) => {
    if (!el) return;
    const handler = () => {
      if (!chkAutoUpdate || !chkAutoUpdate.checked) return;
      const c = parseInt(repeatCount?.value || "1", 10);
      if (c <= 2500) generateRepeatedText(false);
    };
    el.addEventListener("input", handler);
    el.addEventListener("change", handler);
  });

  document.querySelectorAll("[data-repeat-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!repeatCount) return;
      repeatCount.value = btn.dataset.repeatPreset;
      document.querySelectorAll("[data-repeat-preset]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      generateRepeatedText(false);
    });
  });

  document.querySelectorAll("[data-sample-text]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!inputText) return;
      inputText.value = btn.dataset.sampleText;
      generateRepeatedText(false);
    });
  });

  const btnGenerate = document.getElementById("btnGenerate");
  const btnCopyOut = document.getElementById("btnCopyOut");
  const btnDownloadTxt = document.getElementById("btnDownloadTxt");
  const btnDownloadCsv = document.getElementById("btnDownloadCsv");
  const btnShareWA = document.getElementById("btnShareWA");
  const btnShareTG = document.getElementById("btnShareTG");
  const btnShareNative = document.getElementById("btnShareNative");
  const btnClearAll = document.getElementById("btnClearAll");

  if (btnGenerate) btnGenerate.addEventListener("click", () => generateRepeatedText(true));
  if (btnCopyOut) btnCopyOut.addEventListener("click", () => copyToClipboard(outputBox.value, "Repeated text copied!"));
  if (btnClearAll) {
    btnClearAll.addEventListener("click", () => {
      inputText.value = "";
      if (mixerText) mixerText.value = "";
      outputBox.value = "";
      updateStats("");
      showToast("Cleared!");
    });
  }
  if (btnDownloadTxt) {
    btnDownloadTxt.addEventListener("click", () => {
      if (!outputBox.value) return showToast("Generate text first!");
      const blob = new Blob([outputBox.value], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `textrofy-repeater-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Saved as .TXT file!");
    });
  }
  if (btnDownloadCsv) {
    btnDownloadCsv.addEventListener("click", () => {
      if (!outputBox.value) return showToast("Generate text first!");
      const rows = outputBox.value.split(/\r?\n/).map((line, i) => `${i + 1},"${line.replace(/"/g, '""')}"`);
      const csv = "Index,Text\n" + rows.join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `textrofy-repeater-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Saved as .CSV file!");
    });
  }
  if (btnShareWA) {
    btnShareWA.addEventListener("click", () => {
      if (!outputBox.value) return showToast("Generate text first!");
      window.open(`https://wa.me/?text=${encodeURIComponent(outputBox.value.slice(0, 4000))}`, "_blank", "noopener");
    });
  }
  if (btnShareTG) {
    btnShareTG.addEventListener("click", () => {
      if (!outputBox.value) return showToast("Generate text first!");
      window.open(`https://t.me/share/url?url=https://text-repeater.textrofy.online&text=${encodeURIComponent(outputBox.value.slice(0, 3500))}`, "_blank", "noopener");
    });
  }
  if (btnShareNative) {
    btnShareNative.addEventListener("click", async () => {
      if (!outputBox.value) return showToast("Generate text first!");
      if (navigator.share) {
        try {
          await navigator.share({ title: "Textrofy Repeated Text", text: outputBox.value.slice(0, 4000) });
        } catch {}
      } else {
        copyToClipboard(outputBox.value, "Copied for sharing!");
      }
    });
  }

  // ---------- 6. Local Repeat History ----------
  const historyList = document.getElementById("historyList");
  function saveToHistory(text, count) {
    const key = "textrofy_history";
    const items = JSON.parse(localStorage.getItem(key) || "[]");
    const entry = {
      text: text.slice(0, 55),
      full: text,
      count,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    const filtered = items.filter((i) => !(i.full === entry.full && i.count === entry.count));
    filtered.unshift(entry);
    localStorage.setItem(key, JSON.stringify(filtered.slice(0, 5)));
    renderHistory();
  }

  function renderHistory() {
    if (!historyList) return;
    const items = JSON.parse(localStorage.getItem("textrofy_history") || "[]");
    if (!items.length) {
      historyList.innerHTML = `<p style="color:var(--text-muted);font-size:0.84rem;">No recent history yet. Click Repeat Text Now to save quick presets.</p>`;
      return;
    }
    historyList.innerHTML = items.map((item, idx) => `
      <div class="history-item">
        <div>
          <strong>${escapeHtml(item.text)}${item.full.length > 55 ? "..." : ""}</strong>
          <div style="font-size:0.74rem;color:var(--text-muted);">${item.count.toLocaleString()}x • ${item.time}</div>
        </div>
        <button class="btn-3d btn-3d-soft btn-3d-sm" onclick="loadHistoryItem(${idx})">Load</button>
      </div>`).join("");
  }

  window.loadHistoryItem = function (idx) {
    const items = JSON.parse(localStorage.getItem("textrofy_history") || "[]");
    if (!items[idx] || !inputText) return;
    inputText.value = items[idx].full;
    repeatCount.value = items[idx].count;
    generateRepeatedText(false);
    showToast("Loaded from history!");
  };
  renderHistory();

  // ---------- 7. Stylish Unicode Font Studio ----------
  const fancyInput = document.getElementById("fancyInput");
  const fancyResults = document.getElementById("fancyResults");

  function renderFancyFonts() {
    if (!fancyInput || !fancyResults) return;
    const text = fancyInput.value || "Textrofy Style";
    const items = [];
    Object.entries(FONT_MAPS).forEach(([key, cfg]) => {
      items.push({ name: cfg.name, value: convertToUnicodeFont(text, key) });
    });
    CUSTOM_FONTS.forEach((f) => {
      items.push({ name: f.name, value: f.convert(text) });
    });

    fancyResults.innerHTML = items.map((item, i) => `
      <div class="font-result-item">
        <div style="min-width:0;flex:1;">
          <div class="font-result-meta">${item.name}</div>
          <div class="font-result-text" id="fancyOut_${i}">${escapeHtml(item.value)}</div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0;">
          <button class="btn-3d btn-3d-soft btn-3d-sm" onclick="sendFancyToRepeater(${i})" title="Send to Text Repeater">🔁</button>
          <button class="btn-3d btn-3d-primary btn-3d-sm" onclick="copyFancyItem(${i})">Copy</button>
        </div>
      </div>`).join("");
  }

  window.copyFancyItem = function (i) {
    const el = document.getElementById(`fancyOut_${i}`);
    if (el) copyToClipboard(el.textContent, "Stylish font copied!");
  };

  window.sendFancyToRepeater = function (i) {
    const el = document.getElementById(`fancyOut_${i}`);
    if (el && inputText) {
      inputText.value = el.textContent;
      switchTab("tab-repeater");
      generateRepeatedText(false);
      showToast("Sent to Text Repeater!");
    }
  };

  if (fancyInput) {
    fancyInput.addEventListener("input", renderFancyFonts);
    renderFancyFonts();
  }

  // ---------- 8. Blank Text, Emoji Art, Zalgo, Cleaner & Analyzer ----------
  const blankCountInput = document.getElementById("blankCount");
  const blankModeSelect = document.getElementById("blankMode");
  const btnGenBlank = document.getElementById("btnGenBlank");
  const blankOutput = document.getElementById("blankOutput");

  if (btnGenBlank && blankOutput) {
    btnGenBlank.addEventListener("click", () => {
      const count = Math.min(Math.max(parseInt(blankCountInput.value || "5", 10), 1), 3000);
      const char = blankModeSelect.value === "zwsp" ? "\u200B" : "\u3164";
      const sep = blankModeSelect.value === "newline" ? "\n" : "";
      const result = Array(count).fill(char).join(sep);
      blankOutput.value = result;
      copyToClipboard(result, `${count} Invisible characters copied!`);
    });
  }

  const waveEmojiInput = document.getElementById("waveEmojiInput");
  const waveSizeInput = document.getElementById("waveSizeInput");
  const waveStyleSelect = document.getElementById("waveStyleSelect");
  const btnGenWave = document.getElementById("btnGenWave");
  const waveOutput = document.getElementById("waveOutput");

  if (btnGenWave && waveOutput) {
    btnGenWave.addEventListener("click", () => {
      const token = (waveEmojiInput.value || "🔥").trim();
      const size = Math.min(Math.max(parseInt(waveSizeInput.value || "5", 10), 2), 20);
      const mode = waveStyleSelect.value;
      const lines = [];
      if (mode === "wave") {
        for (let i = 1; i <= size; i++) lines.push(token.repeat(i));
        for (let i = size - 1; i >= 1; i--) lines.push(token.repeat(i));
      } else if (mode === "stairs") {
        for (let i = 1; i <= size; i++) lines.push("  ".repeat(i - 1) + token.repeat(2));
      } else if (mode === "diamond") {
        for (let i = 1; i <= size; i++) lines.push("  ".repeat(size - i) + token.repeat(i * 2 - 1));
        for (let i = size - 1; i >= 1; i--) lines.push("  ".repeat(size - i) + token.repeat(i * 2 - 1));
      } else if (mode === "border") {
        lines.push(token.repeat(size));
        for (let i = 0; i < size - 2; i++) lines.push(token + "　".repeat(Math.max(size - 2, 1)) + token);
        lines.push(token.repeat(size));
      } else {
        for (let i = 0; i < size; i++) lines.push(token.repeat(size));
      }
      waveOutput.value = lines.join("\n");
      showToast("Emoji pattern built!");
    });
  }

  const zalgoInput = document.getElementById("zalgoInput");
  const zalgoIntensity = document.getElementById("zalgoIntensity");
  const btnGenZalgo = document.getElementById("btnGenZalgo");
  const zalgoOutput = document.getElementById("zalgoOutput");
  const ZALGO_UP = ["\u030d","\u030e","\u0304","\u0305","\u033f","\u0311","\u0306","\u0310","\u0352","\u0357","\u0351","\u0307","\u0308"];
  const ZALGO_MID = ["\u0315","\u031b","\u0340","\u0341","\u0358","\u0321","\u0322","\u0327","\u0328","\u0334","\u0335","\u0336"];
  const ZALGO_DOWN = ["\u0316","\u0317","\u0318","\u0319","\u031c","\u031d","\u031e","\u031f","\u0320","\u0324","\u0325","\u0326"];

  if (btnGenZalgo && zalgoOutput) {
    btnGenZalgo.addEventListener("click", () => {
      const txt = zalgoInput.value || "Textrofy Glitch";
      const level = parseInt(zalgoIntensity.value || "3", 10);
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      zalgoOutput.value = [...txt].map((ch) => {
        if (ch === " ") return " ";
        let out = ch;
        for (let i = 0; i < level; i++) out += pick(ZALGO_UP) + pick(ZALGO_MID) + pick(ZALGO_DOWN);
        return out;
      }).join("");
      showToast("Zalgo glitch text generated!");
    });
  }

  // Text Cleaner, Sorter & Find/Replace
  const cleanerBox = document.getElementById("cleanerTextBox");
  const cleanerStats = document.getElementById("cleanerStats");
  const findWordInput = document.getElementById("findWordInput");
  const replaceWordInput = document.getElementById("replaceWordInput");

  function updateCleanerStats() {
    if (!cleanerBox || !cleanerStats) return;
    const val = cleanerBox.value;
    const charsNoSpace = val.replace(/\s/g, "").length;
    const words = val.trim() ? val.trim().split(/\s+/).length : 0;
    const sentences = val.trim() ? val.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
    const readMin = Math.max(1, Math.ceil(words / 200));
    cleanerStats.textContent = `Words: ${words} • No-Space Chars: ${charsNoSpace} • Sentences: ${sentences} • ~${words ? readMin : 0} min read`;
  }

  if (cleanerBox) {
    cleanerBox.addEventListener("input", updateCleanerStats);
    updateCleanerStats();
  }

  window.runTextCleaner = function (action) {
    if (!cleanerBox || !cleanerBox.value) return showToast("Paste some text first!");
    let val = cleanerBox.value;
    if (action === "dedupe") {
      val = [...new Set(val.split(/\r?\n/))].join("\n");
      showToast("Duplicate lines removed!");
    } else if (action === "empty") {
      val = val.split(/\r?\n/).filter((l) => l.trim().length > 0).join("\n");
      showToast("Empty lines removed!");
    } else if (action === "spaces") {
      val = val.replace(/[ \t]+/g, " ").trim();
      showToast("Extra spaces trimmed!");
    } else if (action === "sortaz") {
      val = val.split(/\r?\n/).sort((a, b) => a.localeCompare(b)).join("\n");
      showToast("Sorted A → Z!");
    } else if (action === "sortza") {
      val = val.split(/\r?\n/).sort((a, b) => b.localeCompare(a)).join("\n");
      showToast("Sorted Z → A!");
    } else if (action === "revlines") {
      val = val.split(/\r?\n/).reverse().join("\n");
      showToast("Line order reversed!");
    } else if (action === "replace") {
      const findStr = findWordInput ? findWordInput.value : "";
      const repStr = replaceWordInput ? replaceWordInput.value : "";
      if (!findStr) return showToast("Enter text to find!");
      val = val.split(findStr).join(repStr);
      showToast("Replaced all matches!");
    }
    cleanerBox.value = val;
    updateCleanerStats();
  };

  // ---------- 9. Contact Form -> Direct Email App (mailto:) ----------
  const contactForm = document.getElementById("textrofyContactForm");
  const subjectSelect = document.getElementById("contactSubjectSelect");
  const customSubjectWrap = document.getElementById("customSubjectWrap");
  const customSubjectInput = document.getElementById("contactCustomSubject");

  if (subjectSelect && customSubjectWrap) {
    subjectSelect.addEventListener("change", () => {
      customSubjectWrap.style.display = subjectSelect.value === "Custom" ? "block" : "none";
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const userEmail = document.getElementById("contactEmail").value.trim();
      const selectedSub = subjectSelect.value;
      const customSub = customSubjectInput ? customSubjectInput.value.trim() : "";
      const message = document.getElementById("contactMessage").value.trim();

      if (!name || !message) {
        showToast("Please enter your name and message!");
        return;
      }

      const finalSubject =
        selectedSub === "Custom"
          ? customSub || "Support Inquiry - Textrofy Text Repeater"
          : `${selectedSub} - Textrofy Text Repeater`;

      const bodyLines = [
        `Hello Jeetu Maurya (Textrofy Support),`,
        ``,
        `Sender Name: ${name}`,
        `Sender Email: ${userEmail || "Not provided"}`,
        `Selected Topic: ${finalSubject}`,
        `----------------------------------------`,
        `Message:`,
        message,
        `----------------------------------------`,
        `Sent via: ${window.location.href}`,
      ];

      const mailtoUrl = `mailto:textrofysupport@gmail.com?subject=${encodeURIComponent(finalSubject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
      showToast("Opening your Email app...");
      window.location.href = mailtoUrl;
    });
  }
})();
