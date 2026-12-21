
(function() {
  window.egShowToast = function(msg) {
    // Toast popups disabled by user request
  };
  var toggle = document.getElementById("vg-menu-toggle");
  var drawer = document.getElementById("vg-drawer");
  var overlay = document.getElementById("vg-overlay");
  var closeBtn = document.getElementById("vg-drawer-close");
  var vgDrawerActive = false;
  function openDrawer() {
    drawer.classList.add("open");
    overlay.classList.add("active");
    if (!vgDrawerActive) {
      vgDrawerActive = true;
      try { history.pushState({ vgDrawer: true }, ""); } catch (e) {}
    }
  }
  function closeDrawer(fromPopstate) {
    drawer.classList.remove("open");
    overlay.classList.remove("active");
    if (vgDrawerActive) {
      vgDrawerActive = false;
      if (!fromPopstate) {
        try {
          if (history.state && history.state.vgDrawer) history.back();
        } catch (e) {}
      }
    }
  }
  window.closeDrawer = closeDrawer;
  if (toggle) toggle.onclick = function(e) {
    e.stopPropagation();
    // Full Preview open ho to pehle home pe laao
    try {
      var fp = document.getElementById("fullPreviewModal");
      if (fp && fp.classList.contains("open") && typeof window.closeFullPreviewModal === "function") {
        window.closeFullPreviewModal();
        return;
      }
    } catch (err) {}
    drawer.classList.contains("open") ? closeDrawer() : openDrawer();
  };
  if (closeBtn) closeBtn.onclick = closeDrawer;
  if (overlay) overlay.onclick = closeDrawer;
  document.getElementById("vg-menu-history").onclick = function(e) { e.preventDefault(); closeDrawer(false); document.getElementById("historySectionBox").scrollIntoView({ behavior: "smooth" }); };
  document.getElementById("vg-menu-recovery").onclick = function(e) { e.preventDefault(); closeDrawer(true); openRecoveryFullPage(true); };
  document.getElementById("vg-menu-backup").onclick = function(e) { e.preventDefault(); closeDrawer(true); openBackupFullPage(true); };

  var THEMES = [
    { accent: "#a5b4fc", border: "rgba(99,102,241,0.38)", bg: "#0a0a1a", panel: "linear-gradient(145deg,#171738,#0a0a1a)", card: "linear-gradient(145deg,#252554,#0f0f26)", btn: "linear-gradient(135deg,#343473,#151536)", header: "linear-gradient(115deg,#4f46e5,#6366f1,#a5b4fc)", footer: "linear-gradient(135deg,#0a0a1a,#171738)", lightLink: "#4f46e5" },
    { accent: "#c084fc", border: "rgba(147,51,234,0.38)", bg: "#090614", panel: "linear-gradient(145deg,#18122b,#090614)", card: "linear-gradient(145deg,#23193a,#100b1e)", btn: "linear-gradient(135deg,#2e1a47,#130922)", header: "linear-gradient(115deg,#9333ea,#c084fc,#f43f5e)", footer: "linear-gradient(135deg,#0f081c,#1a0b2e)", lightLink: "#9333ea" },
    { accent: "#34d399", border: "rgba(16,185,129,0.38)", bg: "#02120a", panel: "linear-gradient(145deg,#062816,#02120a)", card: "linear-gradient(145deg,#0b3820,#041a0e)", btn: "linear-gradient(135deg,#0f4a29,#052112)", header: "linear-gradient(115deg,#059669,#10b981,#34d399)", footer: "linear-gradient(135deg,#02120a,#062816)", lightLink: "#059669" },
    { accent: "#ffb347", border: "rgba(255,147,40,0.35)", bg: "#090d16", panel: "linear-gradient(145deg,#151b2a,#0c111d)", card: "linear-gradient(145deg,#211e1b,#121722)", btn: "linear-gradient(135deg,#1f293d,#111827)", header: "linear-gradient(115deg,#e95a00,#ff8500,#ffb347)", footer: "linear-gradient(135deg,#101827,#17152b)", lightLink: "#ea580c" },
    { accent: "#38bdf8", border: "rgba(14,165,233,0.38)", bg: "#02101a", panel: "linear-gradient(145deg,#0a2538,#02101a)", card: "linear-gradient(145deg,#0f3754,#051b2b)", btn: "linear-gradient(135deg,#164a70,#082236)", header: "linear-gradient(115deg,#0284c7,#0ea5e9,#38bdf8)", footer: "linear-gradient(135deg,#02101a,#0a2538)", lightLink: "#0284c7" }
  ];
  while (THEMES.length < 30) THEMES.push(Object.assign({}, THEMES[THEMES.length % 5]));
  var idx = parseInt(localStorage.getItem("bst_theme_idx_v2") || "1", 10);
  if (!Number.isFinite(idx) || idx < 1 || idx > 30) idx = 1;
  var darkOn = localStorage.getItem("bst_dark_mode") !== "false";
  function syncTheme() {
    localStorage.setItem("bst_theme_idx_v2", idx);
    document.getElementById("themeIndexDisplay").textContent = idx;
    document.getElementById("darkmodeStatus").textContent = darkOn ? "On" : "Off";
    var t = THEMES[idx - 1];
    document.documentElement.style.setProperty("--link-light-accent", t.lightLink || "#4f46e5");
    if (!darkOn) {
      document.body.classList.add("light-mode");
      ["--bg","--panel-bg","--card-bg","--btn-bg","--header-bg","--footer-bg","--accent","--border"].forEach(function(k) { document.documentElement.style.removeProperty(k); });
      document.documentElement.style.setProperty("--theme-font", t.lightLink || "#4f46e5");
      return;
    }
    document.body.classList.remove("light-mode");
    document.documentElement.style.setProperty("--bg", t.bg);
    document.documentElement.style.setProperty("--panel-bg", t.panel);
    document.documentElement.style.setProperty("--card-bg", t.card);
    document.documentElement.style.setProperty("--btn-bg", t.btn);
    document.documentElement.style.setProperty("--header-bg", t.header);
    document.documentElement.style.setProperty("--footer-bg", t.footer);
    document.documentElement.style.setProperty("--accent", t.accent);
    document.documentElement.style.setProperty("--theme-font", t.accent);
    document.documentElement.style.setProperty("--border", t.border);
  }
  window.applyVipThemeMain = function() { idx = idx >= 30 ? 1 : idx + 1; syncTheme(); };
  window.toggleDarkMode = function() { darkOn = !darkOn; localStorage.setItem("bst_dark_mode", darkOn); syncTheme(); };
  syncTheme();

  var c = document.getElementById("bubble");
  if (c) {
    var ctx = c.getContext("2d");
    function resize() { c.width = window.innerWidth; c.height = window.innerHeight; }
    resize(); window.addEventListener("resize", resize);
    var bs = [];
    for (var i = 0; i < 16; i++) bs.push({ x: Math.random()*c.width, y: Math.random()*c.height, r: Math.random()*3+2, s: Math.random()*0.3+0.1 });
    var bubbleStarted = false;
    function startBubbles() {
      if (bubbleStarted) return;
      bubbleStarted = true;
      (function loop() {
        requestAnimationFrame(loop); ctx.clearRect(0, 0, c.width, c.height);
        bs.forEach(function(b) { b.y -= b.s; if (b.y < 0) { b.y = c.height; b.x = Math.random()*c.width; } ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI*2); ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill(); });
      })();
    }
    // start only after page is fully shown
    if (document.body.classList.contains("vg-ready")) startBubbles();
    else {
      var obs = new MutationObserver(function() {
        if (document.body.classList.contains("vg-ready")) { obs.disconnect(); startBubbles(); }
      });
      obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
      setTimeout(startBubbles, 500);
    }
  }

  var HISTORY_KEY = "israr_homepage_history_v8";
  var TRASH_KEY = "israr_gateway_trash_v1";
  function getHistory() { try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch(e) { return []; } }
  function setHistory(arr) { localStorage.setItem(HISTORY_KEY, JSON.stringify(arr)); }
  function getTrash() {
    var now = Date.now(), limit = 30*24*60*60*1000;
    try { return (JSON.parse(localStorage.getItem(TRASH_KEY)) || []).filter(function(x) { return now - (x.deletedAt || now) < limit; }); } catch(e) { return []; }
  }
  function setTrash(arr) { localStorage.setItem(TRASH_KEY, JSON.stringify(arr)); }
  var vgSubPageActive = false;
  function pushSubPageState(replaceExisting) {
    if (!vgSubPageActive) {
      vgSubPageActive = true;
      try {
        if (replaceExisting && history.state && history.state.vgDrawer) {
          history.replaceState({ vgSubPage: true }, "");
        } else {
          history.pushState({ vgSubPage: true }, "");
        }
      } catch (e) {}
    }
  }
  window.closeSubPage = function(fromPopstate) {
    document.getElementById("subPageView").style.display = "none";
    if (vgSubPageActive) {
      vgSubPageActive = false;
      if (!fromPopstate) {
        try {
          if (history.state && history.state.vgSubPage) history.back();
        } catch (e) {}
      }
    }
    renderHistoryList();
  };
  window.addEventListener("popstate", function() {
    if (vgDrawerActive) {
      closeDrawer(true);
      return;
    }
    if (vgSubPageActive) {
      window.closeSubPage(true);
      return;
    }
  });
  window.openRecoveryFullPage = function(fromDrawer) {
    var trash = getTrash();
    document.getElementById("subPageTitle").textContent = "Recovery Trash Bin (30 Days)";
    var actBox = document.getElementById("subPageActionButtons");
    actBox.style.cssText = "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:100%;margin-top:8px;";
    actBox.innerHTML =
      '<button class="sec-btn" style="width:100%;" onclick="closeSubPage()">Back</button>' +
      '<button class="sec-btn" style="width:100%;" onclick="restoreAllGatewayTrash()">Restore All</button>' +
      '<button class="sec-btn" style="width:100%;color:#ff6b7a;" onclick="emptyGatewayTrash()">Delete All</button>';
    var body = document.getElementById("subPageContentBody");
    body.innerHTML = trash.length ? trash.map(function(item, i) {
      return '<div class="history-item-card" style="cursor:default;margin-bottom:8px;"><div class="history-item-top"><span>' + (item.summary || "Gateway") + '</span><span>' + (item.date || "") + '</span></div><div style="display:flex;gap:8px;"><button class="h-btn" onclick="restoreGatewayTrash(' + i + ')">Restore</button><button class="h-btn del" onclick="permDeleteGatewayTrash(' + i + ')">Permanent Delete</button></div></div>';
    }).join("") : '<div class="box" style="text-align:center;color:var(--muted);">Recovery Trash Bin khali hai.</div>';
    document.getElementById("subPageView").style.display = "flex";
    pushSubPageState(!!fromDrawer);
  };
  window.restoreGatewayTrash = function(i) {
    var tr = getTrash();
    if (!tr.length || i < 0 || i >= tr.length) return;
    var item = tr[i];
    var label = (item && item.summary) ? item.summary : "Gateway";
    function doRestore() {
      var tr2 = getTrash(), h = getHistory();
      if (i < 0 || i >= tr2.length) return;
      var it = tr2.splice(i, 1)[0];
      if (it) {
        delete it.deletedAt;
        h.unshift(it);
        try { setHistory(h); } catch (e) {}
        try { setTrash(tr2); } catch (e) {}
      }
      openRecoveryFullPage();
      if (typeof window.renderHistoryList === "function") window.renderHistoryList();
      if (window.egShowToast) window.egShowToast("Restored to History!");
    }
    if (typeof window.showVgConfirm === "function") {
      window.showVgConfirm(
        "Restore Confirm",
        "Is item ko History box me restore karna hai?\n\n" + label,
        doRestore,
        "Restore"
      );
    } else {
      doRestore();
    }
  };
  window.restoreAllGatewayTrash = function() {
    var tr = getTrash();
    if (!tr.length) {
      if (window.egShowToast) window.egShowToast("Trash already empty!");
      return;
    }
    function doRestoreAll() {
      var tr2 = getTrash(), h = getHistory();
      tr2.forEach(function(it) {
        delete it.deletedAt;
        h.unshift(it);
      });
      try { setHistory(h); } catch (e) {}
      try { setTrash([]); } catch (e) {}
      openRecoveryFullPage();
      if (typeof window.renderHistoryList === "function") window.renderHistoryList();
      if (window.egShowToast) window.egShowToast("All restored to History!");
    }
    if (typeof window.showVgConfirm === "function") {
      window.showVgConfirm(
        "Restore All Confirm",
        "Saare " + tr.length + " items History box me restore ho jayenge. Confirm karein?",
        doRestoreAll,
        "Restore All"
      );
    } else {
      doRestoreAll();
    }
  };
  window.permDeleteGatewayTrash = function(i) {
    var tr = getTrash();
    if (!tr.length || i < 0 || i >= tr.length) return;
    var item = tr[i];
    var label = (item && item.summary) ? item.summary : "Gateway";
    function doPerm() {
      var tr2 = getTrash();
      tr2.splice(i, 1);
      try { setTrash(tr2); } catch (e) {}
      openRecoveryFullPage();
      if (window.egShowToast) window.egShowToast("Permanently deleted!");
    }
    if (typeof window.showVgConfirm === "function") {
      window.showVgConfirm(
        "Permanent Delete",
        "Ye item forever delete ho jayega, wapas nahi aayega.\n\n" + label,
        doPerm,
        "Delete"
      );
    } else {
      doPerm();
    }
  };
  window.emptyGatewayTrash = function() {
    var tr = getTrash();
    if (!tr.length) {
      if (window.egShowToast) window.egShowToast("Trash already empty!");
      return;
    }
    function doEmpty() {
      try { setTrash([]); } catch (e) {}
      openRecoveryFullPage();
      if (window.egShowToast) window.egShowToast("Trash emptied!");
    }
    if (typeof window.showVgConfirm === "function") {
      window.showVgConfirm(
        "Delete All Confirm",
        "Trash ke saare " + tr.length + " items forever delete ho jayenge. Confirm karein?",
        doEmpty,
        "Delete All"
      );
    } else {
      doEmpty();
    }
  };
  window.openBackupFullPage = function(fromDrawer) {
    var hist = getHistory(), defName = "israr-gateway-backup-" + new Date().toISOString().slice(0,10);
    document.getElementById("subPageTitle").textContent = "Backup & Restore Manager";
    document.getElementById("subPageActionButtons").innerHTML = '<button class="sec-btn" onclick="closeSubPage()">Back</button>';
    document.getElementById("subPageContentBody").innerHTML =
      '<div class="box" style="max-width:560px;margin:0 auto;"><p style="margin:0 0 10px;font-size:13px;">Saved Gateways: <strong>' + hist.length + '</strong></p><label class="form-label">Custom Backup File Name</label><div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;"><input type="text" id="gwBackupFileName" value="' + defName + '"><span style="font-weight:700;color:var(--accent,var(--orange-light));">.json</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="generate-btn" style="flex:1;" onclick="exportGatewayJsonBackup()">Save JSON Backup</button><label class="sec-btn" style="flex:1;display:inline-flex;align-items:center;justify-content:center;height:46px;">Import JSON File<input type="file" accept=".json,application/json" style="display:none;" onchange="importGatewayJsonBackup(event)"></label></div></div>';
    document.getElementById("subPageView").style.display = "flex";
    pushSubPageState(!!fromDrawer);
  };
  window.exportGatewayJsonBackup = function() {
    var raw = (document.getElementById("gwBackupFileName").value || "israr-gateway-backup").replace(/\.json$/i, "").replace(/[^a-zA-Z0-9_-]+/g, "-") || "israr-gateway-backup";
    var blob = new Blob([JSON.stringify({ app: "Techno israr Verification Gateway", exportedAt: new Date().toISOString(), history: getHistory(), trash: getTrash() }, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob); var a = document.createElement("a"); a.href = url; a.download = raw + ".json"; a.click();
    setTimeout(function() { URL.revokeObjectURL(url); }, 1500); window.egShowToast("Saved: " + raw + ".json");
  };
  window.importGatewayJsonBackup = function(ev) {
    var f = ev.target.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function(e) {
      try {
        var d = JSON.parse(e.target.result), imported = Array.isArray(d) ? d : (Array.isArray(d.history) ? d.history : null);
        if (!imported) { window.egShowToast("Invalid JSON!"); return; }
        setHistory(imported.concat(getHistory())); if (Array.isArray(d.trash)) setTrash(d.trash.concat(getTrash()));
        closeSubPage(); window.egShowToast("Backup imported!");
      } catch(err) { window.egShowToast("Error reading JSON!"); }
    };
    r.readAsText(f);
  };

  var LANGS = [
    { id: "roman", name: "Roman", label: "Roman" },
    { id: "roman_hindi", name: "Roman Hindi", label: "Roman Hindi" },
    { id: "hi", name: "Only Hindi", label: "हिन्दी" },
    { id: "ur", name: "اردو (Urdu)", label: "اردو" },
    { id: "en", name: "English", label: "English" }
  ];
  var LANG_TITLES = {
    roman: "Techno israr Verification Gateway – Complete Guide",
    roman_hindi: "इसरार टूल जोन वेरिफिकेशन गेटवे – पूरी गाइड",
    hi: "इसरार टूल ज़ोन सत्यापन गेटवे – संपूर्ण मार्गदर्शिका",
    ur: "اسرار ٹول زون ویریفیکیشن گیٹ وے – مکمل گائیڈ",
    en: "Techno israr Verification Gateway – Complete Guide"
  };
  var LANG_EXAMPLES = {
    roman: "Roman: Aaj mai paak hon.",
    roman_hindi: "Roman Hindi: आज मै पाक हूं.",
    hi: "Only Hindi: आज मैं पवित्र हूँ।",
    ur: "Urdu: آج میں پاک ہوں۔",
    en: "English: Today I am pure."
  };
  var MAP_ROMAN_HINDI = {"aaj": "आज", "ke": "के", "digital": "डिजिटल", "time": "टाइम", "me": "मे", "mein": "मे", "jab": "जब", "bhi": "भी", "koi": "कोई", "creator": "क्रिएटर", "creators": "क्रिएटर्स", "blogger": "ब्लॉगर", "developer": "डेवलपर", "ya": "या", "channel": "चैनल", "admin": "एडमिन", "apni": "अपनी", "apna": "अपना", "apne": "अपने", "zaroori": "जरूरी", "file": "फाइल", "files": "फाइल्स", "app": "ऐप", "link": "लिंक", "links": "लिंक्स", "config": "कॉन्फिग", "access": "एक्सेस", "key": "की", "share": "शेयर", "karta": "करता", "karte": "करते", "hai": "है", "hain": "हैं", "to": "तो", "seedha": "सीधा", "dalna": "डालना", "sahi": "सही", "nahi": "नहीं", "hota": "होता", "hoti": "होती", "hote": "होते", "direct": "डायरेक्ट", "dene": "देने", "se": "से", "bots": "बॉट्स", "aur": "और", "copy": "कॉपी", "karne": "करने", "wale": "वाले", "log": "लोग", "turant": "तुरंत", "aapki": "आपकी", "aapka": "आपका", "aapke": "आपके", "aap": "आप", "aapko": "आपको", "mehnat": "मेहनत", "ka": "का", "ki": "की", "ko": "को", "data": "डेटा", "utha": "उठा", "lete": "लेते", "subscriber": "सब्सक्राइबर", "follower": "फॉलोअर", "milta": "मिलता", "milte": "मिलते", "milti": "मिलती", "isi": "इसी", "dikkat": "दिक्कत", "khatam": "खतम", "liye": "लिए", "banaya": "बनाया", "gaya": "गया", "gaye": "गए", "gayi": "गयी", "jisse": "जिससे", "bina": "बिना", "kisi": "किसी", "server": "सर्वर", "kharche": "खर्चे", "page": "पेज", "bana": "बना", "sakte": "सकते", "ye": "ये", "poora": "पूरा", "poori": "पूरी", "poore": "पूरे", "tool": "टूल", "tools": "टूल्स", "browser": "ब्राउजर", "chalta": "चलता", "purane": "पुराने", "purana": "पुराना", "safe": "सेफ", "rakhta": "रखता", "rakhte": "रखते", "rakha": "रखा", "rakhein": "रखें", "sirf": "सिर्फ", "ab": "अब", "sab": "सब", "sabse": "सबसे", "upar": "ऊपर", "neeche": "नीचे", "niche": "नीचे", "button": "बटन", "buttons": "बटन्स", "box": "बॉक्स", "bar": "बार", "search": "सर्च", "edit": "एडिट", "delete": "डिलीट", "history": "हिस्ट्री", "backup": "बैकअप", "recovery": "रिकवरी", "theme": "थीम", "themes": "थीम्स", "dark": "डार्क", "light": "लाइट", "mode": "मोड", "timer": "टाइमर", "captcha": "कैप्चा", "password": "पासवर्ड", "preview": "प्रीव्यू", "full": "फुल", "code": "कोड", "new": "न्यू", "tab": "टैब", "social": "सोशल", "naam": "नाम", "kaam": "काम", "baat": "बात", "bhasha": "भाषा", "saaf": "साफ", "patla": "पतला", "chhota": "छोटा", "chhoti": "छोटी", "bada": "बड़ा", "zyada": "ज्यादा", "kam": "कम", "agar": "अगर", "tabhi": "तभी", "jabki": "जबकि", "lekin": "लेकिन", "bahut": "बहुत", "saare": "सारे", "saari": "सारी", "har": "हर", "ek": "एक", "do": "दो", "teen": "तीन", "char": "चार", "din": "दिन", "raat": "रात", "saath": "साथ", "pahele": "पहले", "pehle": "पहले", "baad": "बाद", "andar": "अंदर", "bahar": "बाहर", "kholte": "खोलते", "kholna": "खोलना", "khulta": "खुलता", "click": "क्लिक", "tap": "टैप", "daba": "दबा", "dabate": "दबाते", "likh": "लिख", "dekh": "देख", "dikhta": "दिखता", "aata": "आता", "aate": "आते", "aati": "आती", "jata": "जाता", "jate": "जाते", "jati": "जाती", "ho": "हो", "hon": "हों", "hum": "हम", "mai": "मै", "main": "मै", "yahan": "यहां", "wanha": "वहां", "jahan": "जहां", "kyunki": "क्योंकि", "waqt": "वक्त", "aasan": "आसान", "aasaani": "आसानी", "behad": "बेहद", "zaroor": "जरूर", "free": "फ्री", "fast": "फास्ट", "clean": "क्लीन", "smooth": "स्मूथ", "mobile": "मोबाइल", "screen": "स्क्रीन", "card": "कार्ड", "line": "लाइन", "drop": "ड्रॉप", "down": "डाउन", "dropdown": "ड्रॉपडाउन", "par": "पर", "hi": "ही", "is": "इस", "us": "उस", "un": "उन", "in": "इन", "wo": "वो", "jo": "जो", "kya": "क्या", "kaise": "कैसे", "kyun": "क्यों", "kabhi": "कभी", "hamesha": "हमेशा", "accha": "अच्छा", "acchi": "अच्छी", "tarika": "तरीका", "tarike": "तरीके", "matlab": "मतलब"};
  var MAP_ONLY_HINDI = {"aaj": "आज", "ke": "के", "digital": "डिजिटल", "time": "समय", "me": "में", "mein": "में", "jab": "जब", "bhi": "भी", "koi": "कोई", "creator": "क्रिएटर", "creators": "क्रिएटर्स", "blogger": "ब्लॉगर", "developer": "डेवलपर", "ya": "या", "channel": "चैनल", "admin": "एडमिन", "apni": "अपनी", "apna": "अपना", "apne": "अपने", "zaroori": "आवश्यक", "file": "फाइल", "files": "फाइल्स", "app": "ऐप", "link": "कड़ी", "links": "कड़ियाँ", "config": "कॉन्फिग", "access": "एक्सेस", "key": "की", "share": "साझा", "karta": "करता", "karte": "करते", "hai": "है", "hain": "हैं", "to": "तो", "seedha": "सीधा", "dalna": "डालना", "sahi": "सही", "nahi": "नहीं", "hota": "होता", "hoti": "होती", "hote": "होते", "direct": "सीधा", "dene": "देने", "se": "से", "bots": "स्वचालित बॉट्स", "aur": "और", "copy": "कॉपी", "karne": "करने", "wale": "वाले", "log": "लोग", "turant": "तुरंत", "aapki": "आपकी", "aapka": "आपका", "aapke": "आपके", "aap": "आप", "aapko": "आपको", "mehnat": "मेहनत", "ka": "का", "ki": "की", "ko": "को", "data": "डेटा", "utha": "उठा", "lete": "लेते", "subscriber": "सब्सक्राइबर", "follower": "फॉलोअर", "milta": "मिलता", "milte": "मिलते", "milti": "मिलती", "isi": "इसी", "dikkat": "समस्या", "khatam": "समाप्त", "liye": "लिए", "banaya": "बनाया", "gaya": "गया", "gaye": "गए", "gayi": "गयी", "jisse": "जिससे", "bina": "बिना", "kisi": "किसी", "server": "सर्वर", "kharche": "खर्च", "page": "पेज", "bana": "बना", "sakte": "सकते", "ye": "ये", "poora": "पूरा", "poori": "पूरी", "poore": "पूरे", "tool": "टूल", "tools": "टूल्स", "browser": "ब्राउजर", "chalta": "चलता", "purane": "पुराने", "purana": "पुराना", "safe": "सुरक्षित", "rakhta": "रखता", "rakhte": "रखते", "rakha": "रखा", "rakhein": "रखें", "sirf": "केवल", "ab": "अब", "sab": "सब", "sabse": "सबसे", "upar": "ऊपर", "neeche": "नीचे", "niche": "नीचे", "button": "बटन", "buttons": "बटन्स", "box": "बॉक्स", "bar": "बार", "search": "सर्च", "edit": "संपादित", "delete": "हटाएँ", "history": "हिस्ट्री", "backup": "बैकअप", "recovery": "रिकवरी", "theme": "थीम", "themes": "थीम्स", "dark": "डार्क", "light": "लाइट", "mode": "मोड", "timer": "टाइमर", "captcha": "कैप्चा", "password": "पासवर्ड", "preview": "प्रीव्यू", "full": "फुल", "code": "कोड", "new": "न्यू", "tab": "टैब", "social": "सोशल", "naam": "नाम", "kaam": "कार्य", "baat": "बात", "bhasha": "भाषा", "saaf": "साफ", "patla": "पतला", "chhota": "छोटा", "chhoti": "छोटी", "bada": "बड़ा", "zyada": "अधिक", "kam": "कम", "agar": "अगर", "tabhi": "तभी", "jabki": "जबकि", "lekin": "लेकिन", "bahut": "बहुत", "saare": "सारे", "saari": "सारी", "har": "हर", "ek": "एक", "do": "दो", "teen": "तीन", "char": "चार", "din": "दिन", "raat": "रात", "saath": "साथ", "pahele": "पहले", "pehle": "पहले", "baad": "बाद", "andar": "अंदर", "bahar": "बाहर", "kholte": "खोलते", "kholna": "खोलना", "khulta": "खुलता", "click": "क्लिक", "tap": "टैप", "daba": "दबा", "dabate": "दबाते", "likh": "लिख", "dekh": "देख", "dikhta": "दिखता", "aata": "आता", "aate": "आते", "aati": "आती", "jata": "जाता", "jate": "जाते", "jati": "जाती", "ho": "हो", "hon": "हूँ", "hum": "हम", "mai": "मैं", "main": "मैं", "yahan": "यहां", "wanha": "वहां", "jahan": "जहां", "kyunki": "क्योंकि", "waqt": "समय", "aasan": "सरल", "aasaani": "सरलता", "behad": "अत्यंत", "zaroor": "अवश्य", "free": "निःशुल्क", "fast": "तेज़", "clean": "स्वच्छ", "smooth": "सुगम", "mobile": "मोबाइल", "screen": "स्क्रीन", "card": "कार्ड", "line": "लाइन", "drop": "ड्रॉप", "down": "डाउन", "dropdown": "ड्रॉपडाउन", "par": "पर", "hi": "ही", "is": "इस", "us": "उस", "un": "उन", "in": "इन", "wo": "वो", "jo": "जो", "kya": "क्या", "kaise": "कैसे", "kyun": "क्यों", "kabhi": "कभी", "hamesha": "हमेशा", "accha": "अच्छा", "acchi": "अच्छी", "tarika": "तरीका", "tarike": "तरीके", "matlab": "मतलब", "khas": "विशेष", "taur": "तौर", "mehfooz": "सुरक्षित", "kharcha": "खर्च", "andaza": "अनुमान", "marzi": "इच्छा", "istemal": "उपयोग", "use": "उपयोग", "check": "जाँच", "save": "सहेजें", "remove": "हटाएँ", "add": "जोड़ें", "update": "अद्यतन", "setting": "सेटिंग", "settings": "सेटिंग्स", "security": "सुरक्षा"};
  var MAP_URDU = {"aaj": "آج", "ke": "کے", "me": "میں", "mein": "میں", "mai": "میں", "main": "میں", "aur": "اور", "hai": "ہے", "hain": "ہیں", "ho": "ہو", "hon": "ہوں", "se": "سے", "ko": "کو", "ka": "کا", "ki": "کی", "par": "پر", "nahi": "نہیں", "aap": "آپ", "aapka": "آپ کا", "aapki": "آپ کی", "aapke": "آپ کے", "aapko": "آپ کو", "apna": "اپنا", "apni": "اپنی", "apne": "اپنے", "ye": "یہ", "wo": "وہ", "jo": "جو", "ya": "یا", "to": "تو", "hi": "ہی", "bhi": "بھی", "har": "ہر", "ek": "ایک", "do": "دو", "char": "چار", "sab": "سب", "sabse": "سب سے", "sirf": "صرف", "agar": "اگر", "jab": "جب", "tab": "تب", "lekin": "لیکن", "kyunki": "کیونکہ", "liye": "لیے", "saath": "ساتھ", "bina": "بنا", "kisi": "کسی", "koi": "کوئی", "safe": "محفوظ", "mehfooz": "محفوظ", "free": "مفت", "zaroori": "ضروری", "zaroor": "ضرور", "dikkat": "دقت", "khatam": "ختم", "naam": "نام", "kaam": "کام", "baat": "بات", "aasan": "آسان", "zyada": "زیادہ", "kam": "کم", "pehle": "پہلے", "baad": "بعد", "upar": "اوپر", "neeche": "نیچے", "niche": "نیچے", "andar": "اندر", "bahar": "باہر", "seedha": "سیدھا", "sahi": "صحیح", "turant": "فوراً", "hamesha": "ہمیشہ", "tool": "ٹول", "tools": "ٹولز", "link": "لنک", "links": "لنکس", "button": "بٹن", "buttons": "بٹنز", "page": "صفحہ", "file": "فائل", "files": "فائلیں", "password": "پاس ورڈ", "timer": "ٹائمر", "history": "ہسٹری", "backup": "بیک اپ", "recovery": "ریکوری", "search": "تلاش", "copy": "کاپی", "delete": "حذف", "edit": "ترمیم", "preview": "پیش نظارہ", "code": "کوڈ", "mode": "موڈ", "theme": "تھیم", "mobile": "موبائل", "browser": "براؤزر", "bhasha": "زبان", "data": "ڈیٹا", "key": "کی", "click": "کلک", "use": "استعمال"};
  var MAP_EN = {"aaj": "Today", "ke": "of", "me": "in", "mein": "in", "mai": "I", "main": "I", "aur": "and", "hai": "is", "hain": "are", "ho": "be", "hon": "am", "se": "from", "ko": "to", "ka": "of", "ki": "of", "par": "on", "nahi": "not", "aap": "you", "aapka": "your", "aapki": "your", "aapke": "your", "aapko": "you", "apna": "your", "apni": "your", "apne": "your", "ye": "this", "wo": "that", "jo": "which", "ya": "or", "to": "then", "hi": "only", "bhi": "also", "har": "every", "ek": "one", "do": "two", "char": "four", "sab": "all", "sabse": "most", "sirf": "only", "agar": "if", "jab": "when", "tab": "then", "lekin": "but", "kyunki": "because", "liye": "for", "saath": "with", "bina": "without", "kisi": "any", "koi": "any", "zaroori": "important", "zaroor": "definitely", "dikkat": "problem", "khatam": "eliminate", "naam": "name", "kaam": "work", "baat": "point", "aasan": "easy", "zyada": "more", "kam": "less", "pehle": "before", "baad": "after", "upar": "above", "neeche": "below", "niche": "below", "andar": "inside", "bahar": "outside", "seedha": "directly", "sahi": "proper", "turant": "instantly", "hamesha": "always", "bhasha": "language", "banaya": "built", "bana": "create", "sakte": "can", "karta": "does", "karte": "do", "milta": "gets", "milte": "are available", "chalta": "runs", "rakhta": "keeps", "rakhte": "keep", "dikhta": "appears", "khulta": "opens", "hota": "is", "hoti": "is", "hote": "are", "kya": "what", "kaise": "how", "kyun": "why"};

  function translateTextNode(str, dict) {
    return str.replace(/[A-Za-z]+/g, function(tok) {
      var low = tok.toLowerCase();
      return Object.prototype.hasOwnProperty.call(dict, low) ? dict[low] : tok;
    });
  }

  function translateFullArticleHtml(sourceHtml, langId) {
    var box = document.createElement("div");
    box.innerHTML = sourceHtml;
    var dict = null;
    if (langId === "roman_hindi") dict = MAP_ROMAN_HINDI;
    else if (langId === "hi") dict = MAP_ONLY_HINDI;
    else if (langId === "ur") dict = MAP_URDU;
    else if (langId === "en") dict = MAP_EN;
    if (!dict) return box.innerHTML;

    var walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, {
      acceptNode: function(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = node.parentElement;
        if (p && (p.tagName === "SCRIPT" || p.tagName === "STYLE" || p.tagName === "CODE")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], cur;
    while ((cur = walker.nextNode())) nodes.push(cur);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].nodeValue = translateTextNode(nodes[i].nodeValue, dict);
    }
    return box.innerHTML;
  }

  var baseArticleHtml = "";
  function applyArticleLang(id) {
    var body = document.getElementById("vgArticleBody"), title = document.getElementById("vgArticleTitle"), btn = document.getElementById("vgLangBtn");
    if (!body) return;
    if (!baseArticleHtml) baseArticleHtml = body.innerHTML;
    var lang = LANGS.find(function(x) { return x.id === id; }) || LANGS[0];
    var converted = translateFullArticleHtml(baseArticleHtml, lang.id);
    var dirAttr = (lang.id === "ur") ? "rtl" : "ltr";
    body.setAttribute("dir", dirAttr);
    body.innerHTML = converted;
    if (title) {
      title.setAttribute("dir", dirAttr);
      title.textContent = LANG_TITLES[lang.id] || LANG_TITLES.roman;
    }
    if (btn) btn.textContent = lang.name;
    document.querySelectorAll(".vg-lang-item").forEach(function(el) {
      el.classList.toggle("active", el.getAttribute("data-id") === lang.id);
    });
    localStorage.setItem("gw_article_lang", lang.id);
  }
  var langList = document.getElementById("vgLangList"), langBtn = document.getElementById("vgLangBtn");
  langList.innerHTML = "";
  LANGS.forEach(function(l) {
    var b = document.createElement("button"); b.type = "button"; b.className = "vg-lang-item"; b.setAttribute("data-id", l.id); b.textContent = l.name;
    b.onclick = function() { applyArticleLang(l.id); langList.classList.remove("open"); };
    langList.appendChild(b);
  });
  langBtn.onclick = function(e) { e.stopPropagation(); langList.classList.toggle("open"); };
  document.addEventListener("click", function() { langList.classList.remove("open"); });
  applyArticleLang(localStorage.getItem("gw_article_lang") || "roman");
})();

document.addEventListener('DOMContentLoaded', () => {
  window.handleTimerPresetChange = function() {
    const val = document.getElementById("timerPresetSelect").value;
    document.getElementById("customTimerWrap").classList.toggle("show", val === "custom");
  };
  function getSelectedTimerSeconds() {
    const val = document.getElementById("timerPresetSelect").value;
    if (val === "custom") {
      const c = parseInt(document.getElementById("customTimerInput").value.trim(), 10);
      return (!isNaN(c) && c > 0) ? c : 10;
    }
    return parseInt(val, 10) || 10;
  }
  window.togglePasswordBox = function() {
    document.getElementById("passwordBoxContainer").classList.toggle("show", document.getElementById("enablePassword").checked);
  };
  window.toggleOutputMode = function() {
    const mode = document.querySelector('input[name="outputMode"]:checked').value;
    document.getElementById("modeKeyLabel").classList.toggle("active-mode", mode === "key");
    document.getElementById("modeUrlLabel").classList.toggle("active-mode", mode === "url");
    document.getElementById("outputFieldLabel").textContent = mode === 'url' ? "Target Download URL" : "Custom Access Key";
    document.getElementById("customAccessKey").placeholder = mode === 'url' ? "e.g. https://example.com/download-file.zip" : "e.g. VIP-AIM-LIFE-TIME-TIS";
  };
  const PLATFORM_CONFIG = {
    youtube: { name: "YouTube", title: "Subscribe", desc: "Subscribe to our official YouTube channel to continue.", btn: "Subscribe on YouTube", placeholder: "e.g. https://youtube.com/@channel" },
    youtube_watch: { name: "YouTube Watch", title: "Watch Video", desc: "Watch our YouTube video for at least 10 seconds to continue.", btn: "Watch Video on YouTube", placeholder: "e.g. https://youtube.com/watch?v=..." },
    facebook: { name: "Facebook", title: "Follow Facebook", desc: "Follow our official Facebook page to unlock the next step.", btn: "Follow on Facebook", placeholder: "e.g. https://facebook.com/page" },
    instagram: { name: "Instagram", title: "Follow Instagram", desc: "Follow our official Instagram profile to continue verification.", btn: "Follow Instagram", placeholder: "e.g. https://instagram.com/username" },
    telegram: { name: "Telegram", title: "Join Telegram", desc: "Join our official Telegram channel to unlock the next step.", btn: "Join Telegram", placeholder: "e.g. https://t.me/channel" },
    twitter: { name: "Twitter / X", title: "Follow Twitter (X)", desc: "Follow our official Twitter (X) profile to continue verification.", btn: "Follow on Twitter (X)", placeholder: "e.g. https://x.com/username" },
    snapchat: { name: "Snapchat", title: "Add Snapchat", desc: "Add our official Snapchat account to continue verification.", btn: "Add on Snapchat", placeholder: "e.g. https://snapchat.com/add/username" },
    pinterest: { name: "Pinterest", title: "Follow Pinterest", desc: "Follow our official Pinterest page to continue verification.", btn: "Follow on Pinterest", placeholder: "e.g. https://pinterest.com/username" },
    tiktok: { name: "TikTok", title: "Follow TikTok", desc: "Follow our official TikTok account to continue verification.", btn: "Follow on TikTok", placeholder: "e.g. https://tiktok.com/@username" },
    discord: { name: "Discord", title: "Join Discord", desc: "Join our official Discord server to unlock the next step.", btn: "Join Discord Server", placeholder: "e.g. https://discord.gg/invite" },
    whatsapp: { name: "WhatsApp", title: "Join WhatsApp", desc: "Follow our official WhatsApp channel to unlock the next step.", btn: "Join WhatsApp Channel", placeholder: "e.g. https://whatsapp.com/channel/..." }
  };
  window.addSelectedPlatform = function(platformKey, customTitle, customUrl) {
    const key = platformKey || document.getElementById("platformSelect").value;
    const config = PLATFORM_CONFIG[key] || PLATFORM_CONFIG["youtube"];
    const list = document.getElementById("dynamicSocialList");
    const card = document.createElement("div"); card.className = "url-card";
    const head = document.createElement("div"); head.className = "url-card-head";
    const tag = document.createElement("div"); tag.className = "platform-tag";
    const nameSpan = document.createElement("span"); nameSpan.className = "platform-name-text"; nameSpan.textContent = customTitle || config.name;
    const editBtn = document.createElement("button"); editBtn.type = "button"; editBtn.className = "edit-pencil-btn"; editBtn.title = "Edit name"; editBtn.textContent = "🖊";
    editBtn.onclick = function() {
      if (tag.querySelector(".inline-platform-edit")) return;
      const inp = document.createElement("input");
      inp.type = "text";
      inp.className = "inline-platform-edit";
      inp.value = nameSpan.textContent;
      nameSpan.style.display = "none";
      editBtn.style.display = "none";
      tag.insertBefore(inp, nameSpan);
      inp.focus();
      inp.select();
      function commitEdit() {
        const val = inp.value.trim();
        if (val) nameSpan.textContent = val;
        inp.remove();
        nameSpan.style.display = "";
        editBtn.style.display = "";
      }
      inp.addEventListener("blur", commitEdit);
      inp.addEventListener("keydown", function(e) {
        if (e.key === "Enter") { e.preventDefault(); commitEdit(); }
        if (e.key === "Escape") { inp.remove(); nameSpan.style.display = ""; editBtn.style.display = ""; }
      });
    };
    tag.appendChild(nameSpan); tag.appendChild(editBtn);
    head.appendChild(tag);
    const row = document.createElement("div"); row.className = "url-row";
    const input = document.createElement("input"); input.type = "url";
    input.dataset.platformKey = key; input.dataset.platformTitle = config.title;
    input.dataset.platformDesc = config.desc; input.dataset.platformBtn = config.btn;
    input.placeholder = config.placeholder; input.value = customUrl || "";
    const removeBtn = document.createElement("button"); removeBtn.type = "button"; removeBtn.className = "remove-btn"; removeBtn.innerHTML = "&times;";
    removeBtn.onclick = function() { card.remove(); };
    row.appendChild(input); row.appendChild(removeBtn); card.appendChild(head); card.appendChild(row); list.appendChild(card);
  };
  function collectLinks() {
    const res = [];
    document.querySelectorAll("#dynamicSocialList .url-card").forEach(function(card) {
      const input = card.querySelector("input[data-platform-key]");
      const nameSpan = card.querySelector(".platform-name-text");
      const url = input.value.trim();
      if (url) res.push({ key: input.dataset.platformKey, platform: nameSpan ? nameSpan.textContent.trim() : input.dataset.platformKey, title: input.dataset.platformTitle, desc: input.dataset.platformDesc, btn: input.dataset.platformBtn, url: url });
    });
    return res;
  }
  window.generateGateway = function() {
    const links = collectLinks();
    const enablePassword = document.getElementById("enablePassword").checked;
    const password = enablePassword ? document.getElementById("verificationPassword").value.trim() : "";
    const outputValue = document.getElementById("customAccessKey").value.trim();
    const outputMode = document.querySelector('input[name="outputMode"]:checked').value;
    const enableCaptcha = document.getElementById("enableCaptcha").checked;
    const timerSeconds = getSelectedTimerSeconds();
    const msg = document.getElementById("message");
    if (!links.length) { msg.textContent = "Please fill in at least one social media link."; return; }
    if (enablePassword && !password) { msg.textContent = "Please enter a verification password."; return; }
    if (!outputValue) { msg.textContent = "Please enter a target value."; return; }

    const btn = document.getElementById("generateBtn");
    const btnText = document.getElementById("generateBtnText");
    const loader = document.getElementById("gwBtnLoader");
    const numEl = document.getElementById("gwLoaderNum");
    btn.disabled = true;
    if (btnText) btnText.style.display = "none";
    if (numEl) numEl.textContent = "1";
    if (loader) {
      loader.style.display = "";
      loader.classList.add("active");
    }

    const duration = 2000;
    const t0 = performance.now();
    const iv = setInterval(function() {
      const elapsed = performance.now() - t0;
      const count = Math.min(99, Math.max(1, Math.floor((elapsed / duration) * 99) + 1));
      if (numEl) numEl.textContent = String(count);
      if (elapsed >= duration) {
        clearInterval(iv);
        if (numEl) numEl.textContent = "99";
        try {
          const code = createGatewayCode(links, enablePassword, password, outputValue, outputMode, enableCaptcha, timerSeconds);
          document.getElementById("generatedCode").value = code;
          document.getElementById("previewFrame").srcdoc = code;
          document.getElementById("result").classList.add("show");
          showCode();
          saveToHistory({ links, enablePassword, password, outputValue, outputMode, enableCaptcha, timerSeconds }, code);
          msg.textContent = "Gateway generated & saved to History!";
        } catch (err) {
          console.error(err);
          msg.textContent = "Generate error: " + (err && err.message ? err.message : "failed");
        } finally {
          // Always hide spinner after count completes
          if (loader) {
            loader.classList.remove("active");
            loader.style.display = "none";
          }
          if (numEl) numEl.textContent = "1";
          if (btnText) btnText.style.display = "inline";
          btn.disabled = false;
          // reset loader display for next run
          setTimeout(function() {
            if (loader) loader.style.display = "";
          }, 50);
        }
      }
    }, 20);
  };
  function saveToHistory(configObj, code) {
    try {
      let history = [];
      try { history = JSON.parse(localStorage.getItem("israr_homepage_history_v8")) || []; } catch(e) { history = []; }
      if (!Array.isArray(history)) history = [];
      const now = new Date();
      const dateStr = now.toLocaleDateString() + " " + now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const summary = (configObj.links || []).map(function(l) { return l.platform || l.key || "Link"; }).join(" -> ") || "Gateway";
      const codeStr = String(code || "");
      const linesN = codeStr ? codeStr.split(/\r?\n/).length : 0;
      const wordsN = codeStr.trim() ? codeStr.trim().split(/\s+/).length : 0;
      const charsN = codeStr.length;
      const entry = {
        config: configObj,
        code: code || "",
        summary: summary,
        date: dateStr,
        views: 0,
        lines: linesN,
        words: wordsN,
        chars: charsN,
        id: "gw_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8)
      };
      history.unshift(entry);
      if (history.length > 80) history = history.slice(0, 80);

      function tryWrite(arr) {
        localStorage.setItem("israr_homepage_history_v8", JSON.stringify(arr));
      }
      try {
        tryWrite(history);
      } catch (quotaErr) {
        // Quota full: drop full HTML code, keep config only (regenerable)
        history = history.map(function(h, i) {
          return {
            config: h.config,
            code: "",
            summary: h.summary,
            date: h.date,
            views: h.views || 0,
            lines: h.lines || 0,
            words: h.words || 0,
            chars: h.chars || 0,
            id: h.id
          };
        });
        // trim further until write succeeds
        while (history.length > 5) {
          try { tryWrite(history); break; } catch (e2) { history.pop(); }
        }
        try { tryWrite(history); } catch (e3) {
          // last resort: only newest item without code
          tryWrite([{ config: configObj, code: "", summary: summary, date: dateStr, views: 0, id: entry.id }]);
        }
      }
      if (typeof window.renderHistoryList === "function") {
        window.renderHistoryList();
      } else if (typeof renderHistoryList === "function") {
        renderHistoryList();
      }
    } catch (err) {
      console.error("saveToHistory failed", err);
      try {
        // emergency minimal save so UI never stays empty after generate
        var emCode = String(code || "");
        var emergency = [{
          config: configObj,
          code: "",
          summary: (configObj.links || []).map(function(l){return l.platform||"Link";}).join(" -> ") || "Gateway",
          date: new Date().toLocaleString(),
          views: 0,
          lines: emCode ? emCode.split(/\r?\n/).length : 0,
          words: emCode.trim() ? emCode.trim().split(/\s+/).length : 0,
          chars: emCode.length,
          id: "gw_em_" + Date.now()
        }];
        localStorage.setItem("israr_homepage_history_v8", JSON.stringify(emergency));
        if (typeof window.renderHistoryList === "function") window.renderHistoryList();
      } catch (e4) {}
    }
  }
  window.renderHistoryList = function() {
    const container = document.getElementById("historyListContainer");
    if (!container) return;
    const searchEl = document.getElementById("gatewayHistorySearch");
    const q = ((searchEl && searchEl.value) || "").toLowerCase().trim();
    let history = [];
    try { history = JSON.parse(localStorage.getItem("israr_homepage_history_v8")) || []; } catch(e) { history = []; }
    if (!Array.isArray(history)) history = [];
    const counter = document.getElementById("historyCounter");
    const totalEl = document.getElementById("totalGenerationsCount");
    if (counter) counter.textContent = "(" + history.length + ")";
    if (totalEl) totalEl.textContent = "Total Gateways Generated: " + history.length;
    if (!history.length) { container.innerHTML = '<div style="text-align:center;color:var(--muted);padding:12px;font-size:12px;">No saved history yet.</div>'; return; }
    container.innerHTML = "";
    history.forEach(function(item, index) {
      const txt = (item.summary + " " + item.date).toLowerCase();
      if (q && txt.indexOf(q) === -1) return;
      const card = document.createElement("div"); card.className = "history-item-card";
      const linkCount = (item.config && Array.isArray(item.config.links)) ? item.config.links.length : 0;
      let codeStr = String(item.code || "");
      let lineCount = item.lines || 0, wordCount = item.words || 0, charCount = item.chars || 0;
      if (codeStr) {
        lineCount = codeStr.split(/\r?\n/).length;
        wordCount = codeStr.trim() ? codeStr.trim().split(/\s+/).length : 0;
        charCount = codeStr.length;
      } else if ((!lineCount && !wordCount && !charCount) && item.config && Array.isArray(item.config.links) && item.config.links.length && typeof createGatewayCode === "function") {
        try {
          var cfg = item.config;
          codeStr = createGatewayCode(
            cfg.links || [],
            !!cfg.enablePassword,
            cfg.password || "",
            cfg.outputValue || "",
            cfg.outputMode || "key",
            !!cfg.enableCaptcha,
            cfg.timerSeconds || 10
          ) || "";
          if (codeStr) {
            lineCount = codeStr.split(/\r?\n/).length;
            wordCount = codeStr.trim() ? codeStr.trim().split(/\s+/).length : 0;
            charCount = codeStr.length;
            // persist healed metrics back into history
            try {
              item.lines = lineCount; item.words = wordCount; item.chars = charCount;
              var histFix = JSON.parse(localStorage.getItem("israr_homepage_history_v8") || "[]");
              if (Array.isArray(histFix) && histFix[index]) {
                histFix[index].lines = lineCount;
                histFix[index].words = wordCount;
                histFix[index].chars = charCount;
                localStorage.setItem("israr_homepage_history_v8", JSON.stringify(histFix));
              }
            } catch (eHeal) {}
          }
        } catch (eRegen) {}
      }
      card.innerHTML =
        '<div class="history-item-top"><span>Social link (' + linkCount + ')</span><span>Views: (' + (item.views || 0) + ') · ' + item.date + '</span></div>' +
        '<div class="history-item-meta-sub"><span>Lines: ' + lineCount + '</span><span>Words: ' + wordCount + '</span><span>Chars: ' + charCount + '</span></div>' +
        '<div class="history-item-buttons" onclick="event.stopPropagation()">' +
          '<button type="button" class="h-btn" onclick="downloadHistoryHtml(' + index + ')">Load</button>' +
          '<button type="button" class="h-btn" onclick="copyHistoryUrl(' + index + ')">URL Copy</button>' +
          '<button type="button" class="h-btn" onclick="shareHistoryItem(' + index + ')">Share</button>' +
          '<button type="button" class="h-btn del" onclick="deleteHistoryItem(' + index + ')">Delete</button>' +
        '</div>';
      card.onmousedown = function(e) { e.preventDefault(); };
      card.onclick = function() {
        try { if (window.getSelection) window.getSelection().removeAllRanges(); } catch (e) {}
        loadHistoryConfig(index);
      };
      container.appendChild(card);
    });
  };
  window.deleteHistoryItem = function(index) {
    let histCheck = [];
    try { histCheck = JSON.parse(localStorage.getItem("israr_homepage_history_v8") || "[]"); } catch(e) { histCheck = []; }
    if (!Array.isArray(histCheck) || index < 0 || index >= histCheck.length) return;
    const targetItem = histCheck[index];
    const label = (targetItem && targetItem.summary) ? targetItem.summary : "Gateway";
    function doDelete() {
      try {
        let hist = [];
        try { hist = JSON.parse(localStorage.getItem("israr_homepage_history_v8") || "[]"); } catch(e) { hist = []; }
        if (!Array.isArray(hist)) hist = [];
        let trash = [];
        try { trash = JSON.parse(localStorage.getItem("israr_gateway_trash_v1") || "[]"); } catch(e) { trash = []; }
        if (!Array.isArray(trash)) trash = [];
        const removed = hist.splice(index, 1)[0];
        if (removed) {
          trash.unshift({
            config: removed.config || null,
            code: "",
            summary: removed.summary || "Gateway",
            date: removed.date || "",
            views: removed.views || 0,
            lines: removed.lines || 0,
            words: removed.words || 0,
            chars: removed.chars || 0,
            id: removed.id || ("gw_del_" + Date.now()),
            deletedAt: Date.now()
          });
        }
        try { localStorage.setItem("israr_homepage_history_v8", JSON.stringify(hist)); }
        catch (eH) { try { localStorage.removeItem("israr_homepage_history_v8"); } catch (eH2) {} }
        try { localStorage.setItem("israr_gateway_trash_v1", JSON.stringify(trash)); }
        catch (eT) { /* quota: history already updated */ }
        if (typeof window.renderHistoryList === "function") window.renderHistoryList();
        if (window.egShowToast) window.egShowToast("Moved to Recovery Trash Bin!");
      } catch (err) {
        console.error(err);
      }
    }
    if (typeof window.showVgConfirm === "function") {
      window.showVgConfirm(
        "Delete Confirm",
        "Kya aap is item ko delete karke Recovery Trash Bin me bhejna chahte hain?\n\n" + label,
        doDelete,
        "Delete"
      );
    } else {
      doDelete();
    }
  };
  function buildHistoryPreviewUrl(item) {
    if (!item || !item.config) return "";
    const cfg = item.config;
    const payload = {
      l: cfg.links || [],
      ep: cfg.enablePassword ? 1 : 0,
      p: cfg.password || "",
      o: cfg.outputValue || "",
      m: cfg.outputMode || "key",
      c: cfg.enableCaptcha ? 1 : 0,
      t: cfg.timerSeconds || 10
    };
    try {
      return (window.__VG_BASE__ || (window.location.origin + window.location.pathname)) + "?gateway=" + btoa(encodeURIComponent(JSON.stringify(payload)));
    } catch (e) {
      return "";
    }
  }
  window.copyHistoryUrl = function(i) {
    let history = JSON.parse(localStorage.getItem("israr_homepage_history_v8") || "[]");
    const item = history[i];
    if (!item) return;
    const url = buildHistoryPreviewUrl(item);
    if (!url) { window.egShowToast("Preview URL nahi ban paya!"); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function() {
        window.egShowToast("Preview URL copied!");
      }).catch(function() {
        prompt("Copy Preview URL:", url);
      });
    } else {
      prompt("Copy Preview URL:", url);
    }
  };
  window.shareHistoryItem = async function(i) {
    let history = JSON.parse(localStorage.getItem("israr_homepage_history_v8") || "[]");
    const item = history[i];
    if (!item || !item.config) return;
    const links = Array.isArray(item.config.links) ? item.config.links : [];
    const socialLines = links.map(function(l) {
      const u = (l.url || "").trim();
      return (l.platform || "Link") + ": " + (/^https?:\/\//i.test(u) ? u : "https://" + u);
    }).join("\n");
    const previewUrl = buildHistoryPreviewUrl(item);
    const shareText = (socialLines ? socialLines + "\n" : "") + previewUrl;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Techno israr Verification Gateway",
          text: shareText
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(shareText);
      window.egShowToast("Social links & Preview URL copied!");
    } else {
      prompt("Share text:", shareText);
    }
  };
  window.loadHistoryConfig = function(index) {
    let history = JSON.parse(localStorage.getItem("israr_homepage_history_v8") || "[]");
    const item = history[index]; if (!item || !item.config) return;
    const cfg = item.config;
    document.getElementById("dynamicSocialList").innerHTML = "";
    (cfg.links || []).forEach(l => addSelectedPlatform(l.key, l.platform, l.url));
    document.getElementById("timerPresetSelect").value = cfg.timerSeconds || 10;
    handleTimerPresetChange();
    document.getElementById("enableCaptcha").checked = !!cfg.enableCaptcha;
    document.getElementById("enablePassword").checked = !!cfg.enablePassword;
    togglePasswordBox();
    if (cfg.enablePassword) document.getElementById("verificationPassword").value = cfg.password || "";
    document.querySelector('input[name="outputMode"][value="' + (cfg.outputMode === "url" ? "url" : "key") + '"]').checked = true;
    toggleOutputMode();
    document.getElementById("customAccessKey").value = cfg.outputValue || "";
    let htmlCode = item.code || "";
    if (!htmlCode && Array.isArray(cfg.links) && cfg.links.length) {
      htmlCode = createGatewayCode(
        cfg.links, !!cfg.enablePassword, cfg.password || "",
        cfg.outputValue || "", cfg.outputMode || "key",
        !!cfg.enableCaptcha, cfg.timerSeconds || 10
      );
    }
    if (htmlCode) {
      document.getElementById("generatedCode").value = htmlCode;
      document.getElementById("previewFrame").srcdoc = htmlCode;
      document.getElementById("result").classList.add("show");
      showCode();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  window.downloadHistoryHtml = function(index) {
    let history = JSON.parse(localStorage.getItem("israr_homepage_history_v8") || "[]");
    const item = history[index]; if (!item) return;
    const cfg = item.config || {};
    let htmlCode = item.code || "";
    if (!htmlCode && Array.isArray(cfg.links) && cfg.links.length) {
      htmlCode = createGatewayCode(
        cfg.links, !!cfg.enablePassword, cfg.password || "",
        cfg.outputValue || "", cfg.outputMode || "key",
        !!cfg.enableCaptcha, cfg.timerSeconds || 10
      );
    }
    if (!htmlCode) return;
    const safeSlug = (cfg.links && cfg.links.length ? cfg.links.map(l => l.platform || "link").join("-") : "gateway")
      .toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-|-$/g, "") || "gateway";
    const fileName = "techno-israr-" + safeSlug + "-" + (index + 1) + ".html";
    const blob = new Blob([htmlCode], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { try { URL.revokeObjectURL(url); } catch (e) {} }, 2500);
  };
  window.showVgConfirm = function(title, message, onConfirm, okLabel) {
    var overlay = document.getElementById("vgConfirmOverlay");
    var titleEl = document.getElementById("vgConfirmTitle");
    var msgEl = document.getElementById("vgConfirmMessage");
    var okBtn = document.getElementById("vgConfirmOk");
    var cancelBtn = document.getElementById("vgConfirmCancel");
    if (!overlay || !okBtn || !cancelBtn) {
      if (window.confirm(message || title)) { if (typeof onConfirm === "function") onConfirm(); }
      return;
    }
    if (titleEl) titleEl.textContent = title || "Confirm";
    if (msgEl) msgEl.textContent = message || "Are you sure?";
    // default ok text, can be Restore / Delete
    okBtn.textContent = okLabel || "OK";
    overlay.classList.add("open");
    // clone buttons to wipe any old listeners
    var okNew = okBtn.cloneNode(true);
    var cancelNew = cancelBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(okNew, okBtn);
    cancelBtn.parentNode.replaceChild(cancelNew, cancelBtn);
    okBtn = okNew;
    cancelBtn = cancelNew;
    okBtn.textContent = okLabel || "OK";
    function closeModal() {
      overlay.classList.remove("open");
    }
    cancelBtn.addEventListener("click", function(e) {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
    });
    okBtn.addEventListener("click", function(e) {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
      try {
        if (typeof onConfirm === "function") onConfirm();
      } catch (err) {
        console.error("confirm action failed", err);
      }
    });
    overlay.onclick = function(e) {
      if (e.target === overlay) closeModal();
    };
  };
  window.clearHistory = function() {
    var hist = [];
    try { hist = JSON.parse(localStorage.getItem("israr_homepage_history_v8") || "[]"); } catch(e) { hist = []; }
    if (!Array.isArray(hist) || !hist.length) {
      if (window.egShowToast) window.egShowToast("History already empty!");
      return;
    }
    window.showVgConfirm(
      "All Delete Confirm",
      "Saari history (" + hist.length + " items) 30-day Recovery Trash Bin me chali jayegi. Confirm karein?",
      function() {
        try {
          // 1) ALWAYS clear history first so UI never stays stuck
          localStorage.removeItem("israr_homepage_history_v8");
          localStorage.setItem("israr_homepage_history_v8", "[]");
        } catch (e1) {
          try { localStorage.setItem("israr_homepage_history_v8", "[]"); } catch (e1b) {}
        }
        // 2) Move lightweight copies to trash (no full HTML code → avoids quota fail)
        try {
          var trash = [];
          try { trash = JSON.parse(localStorage.getItem("israr_gateway_trash_v1") || "[]"); } catch(e) { trash = []; }
          if (!Array.isArray(trash)) trash = [];
          var now = Date.now();
          hist.forEach(function(h) {
            trash.unshift({
              config: h.config || null,
              code: "",
              summary: h.summary || "Gateway",
              date: h.date || "",
              views: h.views || 0,
              lines: h.lines || 0,
              words: h.words || 0,
              chars: h.chars || 0,
              id: h.id || ("gw_del_" + now),
              deletedAt: now
            });
          });
          if (trash.length > 100) trash = trash.slice(0, 100);
          try {
            localStorage.setItem("israr_gateway_trash_v1", JSON.stringify(trash));
          } catch (quotaErr) {
            // shrink until fits
            while (trash.length > 5) {
              trash.pop();
              try { localStorage.setItem("israr_gateway_trash_v1", JSON.stringify(trash)); break; } catch (e2) {}
            }
            try { localStorage.setItem("israr_gateway_trash_v1", JSON.stringify(trash.slice(0, 5))); } catch (e3) {}
          }
        } catch (eTrash) {
          console.error("trash save failed", eTrash);
        }
        // 3) Force UI refresh
        try {
          if (typeof window.renderHistoryList === "function") window.renderHistoryList();
        } catch (eR) {}
        try {
          var counter = document.getElementById("historyCounter");
          var totalEl = document.getElementById("totalGenerationsCount");
          var container = document.getElementById("historyListContainer");
          if (counter) counter.textContent = "(0)";
          if (totalEl) totalEl.textContent = "Total Gateways Generated: 0";
          if (container) container.innerHTML = '<div style="text-align:center;color:var(--muted);padding:12px;font-size:12px;">No saved history yet.</div>';
        } catch (eUI) {}
        if (window.egShowToast) window.egShowToast("All history moved to Recovery!");
      },
      "Delete"
    );
  };
  window.getShareableLink = function() {
    const links = collectLinks();
    const enablePassword = document.getElementById("enablePassword").checked;
    const password = enablePassword ? document.getElementById("verificationPassword").value.trim() : "";
    const outputValue = document.getElementById("customAccessKey").value.trim();
    const outputMode = document.querySelector('input[name="outputMode"]:checked').value;
    const enableCaptcha = document.getElementById("enableCaptcha").checked;
    const timerSeconds = getSelectedTimerSeconds();
    if (!links.length || !outputValue) return "";
    const payload = { l: links, ep: enablePassword ? 1 : 0, p: password, o: outputValue, m: outputMode, c: enableCaptcha ? 1 : 0, t: timerSeconds };
    return (window.__VG_BASE__ || (window.location.origin + window.location.pathname)) + "?gateway=" + btoa(encodeURIComponent(JSON.stringify(payload)));
  };
  window.copyShareableLink = async function() {
    const u = getShareableLink(); if (!u) { alert("Fill data first."); return; }
    try { await navigator.clipboard.writeText(u); window.egShowToast("Share link copied!"); } catch(e) { prompt("Copy link:", u); }
  };
  window.openTestInNewTab = function() {
    const u = getShareableLink();
    if (!u) { alert("Generate first."); return; }
    try {
      const links = collectLinks();
      const outputValue = document.getElementById("customAccessKey").value.trim();
      let history = JSON.parse(localStorage.getItem("israr_homepage_history_v8")) || [];
      let matched = history.find(h => h.config && JSON.stringify(h.config.links) === JSON.stringify(links) && h.config.outputValue === outputValue);
      if (matched) {
        matched.views = (matched.views || 0) + 1;
        localStorage.setItem("israr_homepage_history_v8", JSON.stringify(history));
        renderHistoryList();
      }
    } catch (e) {}
    window.open(u, "_blank");
  };
  window.showCode = function() {
    document.getElementById("codeView").style.display = "block";
    document.getElementById("previewView").style.display = "none";
    document.getElementById("codeTab").classList.add("active");
    document.getElementById("previewTab").classList.remove("active");
  };
  window.showPreview = function() {
    const code = document.getElementById("generatedCode").value;
    if (code) document.getElementById("previewFrame").srcdoc = code;
    document.getElementById("codeView").style.display = "none";
    document.getElementById("previewView").style.display = "block";
    document.getElementById("codeTab").classList.remove("active");
    document.getElementById("previewTab").classList.add("active");
  };
  var vgFullPreviewActive = false;
  window.openFullPreviewPage = function() {
    let code = document.getElementById("generatedCode").value;
    if (!code) {
      const links = collectLinks();
      const outputValue = document.getElementById("customAccessKey").value.trim();
      if (links.length && outputValue) {
        const enablePassword = document.getElementById("enablePassword").checked;
        const password = enablePassword ? document.getElementById("verificationPassword").value.trim() : "";
        const outputMode = document.querySelector('input[name="outputMode"]:checked').value;
        const enableCaptcha = document.getElementById("enableCaptcha").checked;
        const timerSeconds = getSelectedTimerSeconds();
        code = createGatewayCode(links, enablePassword, password, outputValue, outputMode, enableCaptcha, timerSeconds);
      }
    }
    if (!code) return;
    const modal = document.getElementById("fullPreviewModal");
    const frame = document.getElementById("fullPreviewFrame");
    if (frame) frame.srcdoc = code;
    if (modal) modal.classList.add("open");
    if (!vgFullPreviewActive) {
      vgFullPreviewActive = true;
      try { history.pushState({ vgFullPreview: true }, ""); } catch (e) {}
    }
  };
  window.closeFullPreviewModal = function(fromPopstate) {
    const modal = document.getElementById("fullPreviewModal");
    const frame = document.getElementById("fullPreviewFrame");
    if (modal) modal.classList.remove("open");
    if (frame) frame.srcdoc = "";
    if (vgFullPreviewActive) {
      vgFullPreviewActive = false;
      if (!fromPopstate) {
        try {
          if (history.state && history.state.vgFullPreview) history.back();
        } catch (e) {}
      }
    }
  };
  window.addEventListener("popstate", function() {
    if (vgFullPreviewActive) {
      window.closeFullPreviewModal(true);
    }
  });
  window.copyCode = async function() { const code = document.getElementById("generatedCode").value; if (code) { await navigator.clipboard.writeText(code); window.egShowToast("Code copied!"); } };

  function checkAndRenderSharedGateway() {
    const urlParams = new URLSearchParams(window.location.search);
    const encodedData = urlParams.get("gateway");
    if (!encodedData) return false;
    try {
      const jsonStr = decodeURIComponent(atob(encodedData));
      const data = JSON.parse(jsonStr);
      if (data && data.l && data.o) {
        try {
          let history = JSON.parse(localStorage.getItem("israr_homepage_history_v8")) || [];
          let matched = history.find(h => JSON.stringify(h.config.links) === JSON.stringify(data.l) && h.config.outputValue === data.o);
          if (matched) {
            matched.views = (matched.views || 0) + 1;
            localStorage.setItem("israr_homepage_history_v8", JSON.stringify(history));
          }
        } catch(e){}
        const code = createGatewayCode(data.l, data.ep === 1, data.p || '', data.o, data.m || 'key', data.c === 1, data.t || 10);
        document.open();
        document.write(code);
        document.close();
        return true;
      }
    } catch (err) {
      console.error("Invalid gateway payload", err);
    }
    return false;
  }

  function createGatewayCode(links, enablePassword, password, outputValue, outputMode, enableCaptcha, timerSeconds) {
    const ops = ['+', '-', '*'];
    const chosenOp = ops[Math.floor(Math.random() * ops.length)];
    let n1, n2, captchaAnswer;
    if (chosenOp === '+') { n1 = Math.floor(Math.random() * 8) + 2; n2 = Math.floor(Math.random() * 8) + 1; captchaAnswer = n1 + n2; }
    else if (chosenOp === '-') { n1 = Math.floor(Math.random() * 8) + 5; n2 = Math.floor(Math.random() * 4) + 1; captchaAnswer = n1 - n2; }
    else { n1 = Math.floor(Math.random() * 5) + 1; n2 = Math.floor(Math.random() * 5) + 1; captchaAnswer = n1 * n2; }

    const totalSocial = links.length;
    const captchaStepNum = enableCaptcha ? (totalSocial + 1) : null;
    let passStepNum = null;
    let currentStep = totalSocial;
    if (enableCaptcha) currentStep++;
    if (enablePassword) passStepNum = ++currentStep;
    const keyStepNum = ++currentStep;

    function pad(n){ return n < 10 ? "0" + n : "" + n; }

    let html = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width,initial-scale=1.0">\n<title>Secure Verification</title>\n<style>\n';
    html += '*{margin:0;padding:0;box-sizing:border-box;}\n:root{--bg:#03050b;--cyan:#42e8ff;--purple:#8c6cff;--green:#4ce3a8;--red:#ff647c;--text:#f5f8ff;--muted:#7f8ca3;}\nhtml{scroll-behavior:smooth;}\nbody{min-height:100vh;font-family:Inter,Arial,sans-serif;color:var(--text);background:radial-gradient(circle at 10% 0%,rgba(45,210,255,.12),transparent 28%),radial-gradient(circle at 90% 10%,rgba(125,76,255,.14),transparent 30%),#03050b;overflow-x:hidden;}\n';
    html += '.header{position:sticky;top:0;z-index:50;height:68px;padding:0 20px;display:flex;align-items:center;justify-content:space-between;background:rgba(3,7,15,.85);border-bottom:1px solid rgba(255,255,255,.07);backdrop-filter:blur(20px);}\n';
    html += '.brand{display:flex;align-items:center;gap:10px;color:#bdf6ff;font-size:11px;font-weight:800;letter-spacing:2px;}\n';
    html += '.brand-dot{width:8px;height:8px;border-radius:50%;background:var(--cyan);box-shadow:0 0 10px var(--cyan);animation:brandPulse 1.35s ease-in-out infinite;}\n@keyframes brandPulse{0%,100%{opacity:1;transform:scale(1);box-shadow:0 0 12px var(--cyan);}50%{opacity:0.2;transform:scale(0.75);box-shadow:0 0 2px var(--cyan);}}\n';
    html += '.admin{color:#65738a;font-size:9px;font-weight:700;letter-spacing:1px;}\n';
    html += '.wrapper{width:min(680px,100%);margin:auto;padding:36px 14px 56px;}\n';
    html += '.hero{text-align:center;padding-bottom:24px;}\n';
    html += '.badge{display:inline-flex;align-items:center;gap:8px;padding:7px 13px;border-radius:50px;color:#72eaff;background:rgba(55,220,255,.1);border:1px solid rgba(72,222,255,.22);font-size:9px;font-weight:800;letter-spacing:1.5px;}\n';
    html += 'h1{margin-top:14px;font-size:34px;font-weight:700;color:#b9f7ff;}\n';
    html += '.hero p{margin:10px auto 0;color:#7f8ca3;font-size:12px;line-height:1.7;}\n';
    html += '.panel{padding:12px;border-radius:26px;background:rgba(16,25,43,.92);border:1px solid rgba(255,255,255,.09);}\n';
    html += '.step{position:relative;padding:20px;margin-bottom:11px;border-radius:20px;background:rgba(11,20,35,.88);border:1px solid rgba(255,255,255,.07);opacity:0.42;transition:.3s;}\n';
    html += '.step:last-child{margin-bottom:0;}\n.step.active{opacity:1;border-color:rgba(66,218,255,.38);}\n.step.done{opacity:0.92;border-color:rgba(76,227,168,.32);}\n';
    html += '.head{display:flex;align-items:center;justify-content:space-between;}\n.num{color:#5be4ff;font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;}\n';
    html += '.status{padding:4px 9px;border-radius:20px;font-size:8px;font-weight:800;letter-spacing:1.2px;background:rgba(255,255,255,.04);color:#7f8ca3;}\n';
    html += '.active .status{color:#59dcff;background:rgba(65,220,255,.12);}\n.done .status{color:#5ce5ae;background:rgba(76,227,168,.12);}\n';
    html += 'h2{margin-top:12px;font-size:17px;}\n.desc{margin:6px 0 14px;color:#8fa0ba;font-size:11.5px;line-height:1.6;}\n';
    html += 'button{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;border:0;border-radius:12px;color:#061019;font-size:12.5px;font-weight:800;cursor:pointer;background:linear-gradient(110deg,#42e5ff,#7288ff 55%,#a174ff);}\n';
    html += 'button:disabled{opacity:.35;cursor:not-allowed;}\n';
    html += 'input{width:100%;height:44px;padding:0 14px;margin-bottom:10px;outline:none;border:1px solid rgba(255,255,255,.1);border-radius:12px;background:#060d18;color:#fff;font-size:12px;}\n';
    html += '.captcha{height:52px;margin-bottom:10px;display:flex;justify-content:center;align-items:center;gap:10px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:#060e1a;font-size:18px;}\n';
    html += '.msg{min-height:16px;margin-top:8px;font-size:11px;color:#7f8ca3;}\n';
    html += '.timer-box{display:none;margin:10px 0;padding:14px;text-align:center;border-radius:14px;border:1px solid rgba(66,224,255,.25);background:rgba(47,196,255,.08);}\n.timer-box.show{display:block;}\n';
    html += '.timer{margin-top:4px;color:#5ce6ff;font-size:26px;font-weight:800;}\n.progress{height:4px;margin-top:10px;border-radius:10px;background:rgba(255,255,255,.08);overflow:hidden;}\n.progress-bar{width:0%;height:100%;background:linear-gradient(90deg,var(--cyan),var(--purple));}\n';
    html += '.key{padding:14px;border-radius:12px;border:1px solid rgba(76,227,168,.35);background:rgba(65,227,168,.08);color:#65edb7;font-family:monospace;font-size:15px;font-weight:bold;text-align:center;word-break:break-all;}\n';
    html += '.copy-btn{margin-top:10px;background:linear-gradient(110deg,#4ce3a8,#1ecb88);color:#02110c;padding:12px;border-radius:12px;display:block;text-align:center;text-decoration:none;font-weight:800;}\n';
    html += '.footer{margin-top:20px;text-align:center;color:#4a5568;font-size:10px;letter-spacing:1px;}\n</style>\n</head>\n<body>\n';
    html += '<header class="header"><div class="brand"><span class="brand-dot"></span>SECURE ACCESS</div><div class="admin">GATEWAY PREVIEW</div></header>\n';
    html += '<main class="wrapper"><section class="hero"><div class="badge">VERIFICATION REQUIRED</div><h1>Access Gateway</h1><p>Complete the verification steps below to unlock your access key or file.</p></section><section class="panel">\n';

    links.forEach(function(item, idx){
      const sNum = idx + 1;
      const isFirst = (idx === 0);
      html += '<div class="step ' + (isFirst ? 'active' : '') + '" id="step' + sNum + '"><div class="head"><span class="num">Step ' + sNum + '</span><span class="status" id="status' + sNum + '">' + (isFirst ? 'READY' : 'LOCKED') + '</span></div><h2>' + item.platform + '</h2><p class="desc">' + item.desc + '</p><button type="button" id="btn' + sNum + '" ' + (isFirst ? '' : 'disabled') + ' onclick="startSocialStep(' + sNum + ')">' + item.btn + '</button><div id="timer' + sNum + '" class="timer-box"><div style="font-size:9px;letter-spacing:1px;">VERIFICATION IN PROGRESS</div><div class="timer" id="count' + sNum + '">' + timerSeconds + '</div><div class="progress"><div class="progress-bar" id="progress' + sNum + '"></div></div></div><div class="msg" id="msg' + sNum + '"></div></div>\n';
    });

    if (enableCaptcha) {
      html += '<div class="step" id="step' + captchaStepNum + '"><div class="head"><span class="num">Step ' + captchaStepNum + '</span><span class="status" id="status' + captchaStepNum + '">LOCKED</span></div><h2>Final Captcha</h2><p class="desc">Confirm that you are not a robot.</p><div class="captcha"><b>' + n1 + '</b><span>' + chosenOp + '</span><b>' + n2 + '</b><span>= ?</span></div><input id="captchaInput" type="number" placeholder="Enter answer" disabled><button type="button" id="captchaBtn" disabled onclick="verifyCaptcha()">Verify Captcha</button><div class="msg" id="msg' + captchaStepNum + '"></div></div>\n';
    }
    if (enablePassword) {
      html += '<div class="step" id="step' + passStepNum + '"><div class="head"><span class="num">Step ' + passStepNum + '</span><span class="status" id="status' + passStepNum + '">LOCKED</span></div><h2>Verification Password</h2><p class="desc">Enter the password provided by the administrator.</p><input id="passwordInput" type="password" placeholder="Enter verification password" disabled><button type="button" id="passwordBtn" disabled onclick="verifyPassword()">Verify Password</button><div class="msg" id="msg' + passStepNum + '"></div></div>\n';
    }

    html += '<div class="step" id="step' + keyStepNum + '"><div class="head"><span class="num">Step ' + keyStepNum + '</span><span class="status" id="status' + keyStepNum + '">LOCKED</span></div><h2>' + (outputMode === 'url' ? 'Download File' : 'Your Access Key') + '</h2><p class="desc">' + (outputMode === 'url' ? 'Your file download link is locked until verification completes.' : 'Your access key is locked until verification completes.') + '</p><div id="keyBox"><div style="font-size:11px;color:#64748a;text-align:center;padding:10px;">Complete previous steps to unlock.</div></div></div>\n';
    html += '</section><div class="footer">SECURE ACCESS GATEWAY</div></main>\n<script>\n';
    html += 'const LINKS=' + JSON.stringify(links) + ';const ENABLE_PASSWORD=' + enablePassword + ';const PASSWORD=' + JSON.stringify(password) + ';const OUTPUT_VAL=' + JSON.stringify(outputValue) + ';const OUTPUT_MODE=' + JSON.stringify(outputMode) + ';const ENABLE_CAPTCHA=' + enableCaptcha + ';const TIMER_SECONDS=' + timerSeconds + ';const ANSWER=' + captchaAnswer + ';const CAPTCHA_STEP=' + (captchaStepNum || 'null') + ';const PASS_STEP=' + (passStepNum || 'null') + ';const KEY_STEP=' + keyStepNum + ';\n';
    html += 'function activate(n){var s=document.getElementById("step"+n),st=document.getElementById("status"+n);if(s)s.classList.add("active");if(st)st.textContent="READY";}\n';
    html += 'function complete(n){var s=document.getElementById("step"+n),st=document.getElementById("status"+n);if(s){s.classList.remove("active");s.classList.add("done");}if(st)st.textContent="DONE";}\n';
    html += 'function openUrl(u){if(!/^https?:\\/\\//i.test(u))u="https://"+u;window.open(u,"_blank");}\n';
    html += 'var pendingStep=null,timerRunning=false,safetyTimer=null;\n';
    html += 'function startSocialStep(s){if(timerRunning)return;var item=LINKS[s-1],btn=document.getElementById("btn"+s),msg=document.getElementById("msg"+s);btn.disabled=true;btn.textContent="Action Opened... Return to verify";if(msg){msg.textContent="Complete action and return here.";msg.style.color="#42e8ff";}pendingStep=s;openUrl(item.url.trim());if(safetyTimer)clearTimeout(safetyTimer);safetyTimer=setTimeout(function(){if(pendingStep===s)startCount(s);},3000);}\n';
    html += 'function onRet(){if(pendingStep!==null&&!timerRunning){var s=pendingStep;pendingStep=null;if(safetyTimer)clearTimeout(safetyTimer);startCount(s);}}\nwindow.addEventListener("focus",onRet);document.addEventListener("visibilitychange",function(){if(!document.hidden)onRet();});\n';
    html += 'function startCount(s){timerRunning=true;var btn=document.getElementById("btn"+s),tb=document.getElementById("timer"+s),ce=document.getElementById("count"+s),pe=document.getElementById("progress"+s),t=TIMER_SECONDS;if(tb)tb.classList.add("show");var iv=setInterval(function(){t--;if(ce)ce.textContent=Math.max(0,t);if(pe)pe.style.width=((TIMER_SECONDS-t)/TIMER_SECONDS*100)+"%";if(t<=0){clearInterval(iv);timerRunning=false;if(tb)tb.classList.remove("show");complete(s);btn.textContent="Completed";unlockNext(s);}},1000);}\n';
    html += 'function unlockNext(s){var n=s+1;if(n<=LINKS.length){activate(n);var b=document.getElementById("btn"+n);if(b)b.disabled=false;}else if(ENABLE_CAPTCHA&&n===CAPTCHA_STEP){activate(CAPTCHA_STEP);document.getElementById("captchaInput").disabled=false;document.getElementById("captchaBtn").disabled=false;}else if(ENABLE_PASSWORD&&n===PASS_STEP){activate(PASS_STEP);document.getElementById("passwordInput").disabled=false;document.getElementById("passwordBtn").disabled=false;}else{finish();}}\n';
    if (enableCaptcha) {
      html += 'function verifyCaptcha(){var v=Number(document.getElementById("captchaInput").value.trim()),m=document.getElementById("msg"+CAPTCHA_STEP);if(v!==ANSWER){m.textContent="Incorrect answer.";m.style.color="#ff647c";return;}complete(CAPTCHA_STEP);document.getElementById("captchaInput").disabled=true;document.getElementById("captchaBtn").disabled=true;if(ENABLE_PASSWORD){activate(PASS_STEP);document.getElementById("passwordInput").disabled=false;document.getElementById("passwordBtn").disabled=false;}else{finish();}}\n';
    }
    if (enablePassword) {
      html += 'function verifyPassword(){var v=document.getElementById("passwordInput").value.trim(),m=document.getElementById("msg"+PASS_STEP);if(v!==PASSWORD){m.textContent="Invalid password.";m.style.color="#ff647c";return;}complete(PASS_STEP);document.getElementById("passwordInput").disabled=true;document.getElementById("passwordBtn").disabled=true;finish();}\n';
    }
    html += 'function finish(){complete(KEY_STEP);var kb=document.getElementById("keyBox");if(OUTPUT_MODE==="url"){var u=/^https?:\\/\\//i.test(OUTPUT_VAL)?OUTPUT_VAL:("https://"+OUTPUT_VAL);kb.innerHTML=\'<a class="copy-btn" href="\'+u+\'" target="_blank" rel="noopener noreferrer">Download File Now</a>\';}else{kb.innerHTML=\'<div class="key">\'+OUTPUT_VAL+\'</div><button class="copy-btn" onclick="navigator.clipboard.writeText(OUTPUT_VAL);this.textContent=\\\'Copied!\\\'">Copy Access Key</button>\';}}\n';
    html += '</' + 'script></body></html>';
    return html;
  }

  if (checkAndRenderSharedGateway()) return;

  if (!document.querySelectorAll("#dynamicSocialList .url-card").length) {
    addSelectedPlatform("youtube");
    addSelectedPlatform("telegram");
  }
  // password default ON already in HTML; keep box visible
  try { togglePasswordBox(); } catch (e) {}
  renderHistoryList();
});
