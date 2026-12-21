
(function() {
  window.egShowToast = function(msg) {
    // Toast popups disabled by user request
  };
  var toggle = document.getElementById("vg-menu-toggle");
  var drawer = document.getElementById("vg-drawer");
  var overlay = document.getElementById("vg-overlay");
  var closeBtn = document.getElementById("vg-drawer-close");
  function openDrawer() { drawer.classList.add("open"); overlay.classList.add("active"); }
  function closeDrawer() { drawer.classList.remove("open"); overlay.classList.remove("active"); }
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
  document.getElementById("vg-menu-history").onclick = function(e) { e.preventDefault(); closeDrawer(); document.getElementById("historySectionBox").scrollIntoView({ behavior: "smooth" }); };
  document.getElementById("vg-menu-recovery").onclick = function(e) { e.preventDefault(); closeDrawer(); openRecoveryFullPage(); };
  document.getElementById("vg-menu-backup").onclick = function(e) { e.preventDefault(); closeDrawer(); openBackupFullPage(); };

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
  window.closeSubPage = function() { document.getElementById("subPageView").style.display = "none"; renderHistoryList(); };
  window.openRecoveryFullPage = function() {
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
  window.openBackupFullPage = function() {
    var hist = getHistory(), defName = "israr-gateway-backup-" + new Date().toISOString().slice(0,10);
    document.getElementById("subPageTitle").textContent = "Backup & Restore Manager";
    document.getElementById("subPageActionButtons").innerHTML = '<button class="sec-btn" onclick="closeSubPage()">Back</button>';
    document.getElementById("subPageContentBody").innerHTML =
      '<div class="box" style="max-width:560px;margin:0 auto;"><p style="margin:0 0 10px;font-size:13px;">Saved Gateways: <strong>' + hist.length + '</strong></p><label class="form-label">Custom Backup File Name</label><div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;"><input type="text" id="gwBackupFileName" value="' + defName + '"><span style="font-weight:700;color:var(--accent,var(--orange-light));">.json</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="generate-btn" style="flex:1;" onclick="exportGatewayJsonBackup()">Save JSON Backup</button><label class="sec-btn" style="flex:1;display:inline-flex;align-items:center;justify-content:center;height:46px;">Import JSON File<input type="file" accept=".json,application/json" style="display:none;" onchange="importGatewayJsonBackup(event)"></label></div></div>';
    document.getElementById("subPageView").style.display = "flex";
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

