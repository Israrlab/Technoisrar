
(function () {
  "use strict";

  /* STATE STORAGE */
  var savedTools = JSON.parse(localStorage.getItem("bst_saved_tools") || "[]");
  var historyList = JSON.parse(localStorage.getItem("bst_history_list") || "[]");
  var privateCards = JSON.parse(localStorage.getItem("bst_private_cards") || "[]");
  var privateRecovery = JSON.parse(localStorage.getItem("bst_private_recovery") || "[]");
  var privateActivity = JSON.parse(localStorage.getItem("bst_private_activity") || "[]");
  var searchHistory = [];
  try { searchHistory = JSON.parse(localStorage.getItem("bst_search_history_v1") || "[]"); } catch (searchHistoryError) { searchHistory = []; }
  if (!Array.isArray(searchHistory)) searchHistory = [];
  searchHistory = searchHistory.filter(function(word){ return typeof word === "string" && word.trim(); }).slice(0, 200);
  var lockedCards = JSON.parse(localStorage.getItem("bst_locked_cards") || "[]");
  var categories = JSON.parse(localStorage.getItem("bst_categories") || "[]");
  var vaultPattern = JSON.parse(localStorage.getItem("bst_vault_pattern") || "[]");
  var patternResetInProgress = false;
  var currentThemeIdx = parseInt(localStorage.getItem("bst_theme_idx") || "1", 10);
  if (!Number.isFinite(currentThemeIdx) || currentThemeIdx < 1 || currentThemeIdx > 30) currentThemeIdx = 1;
  var patternFailedAttempts = parseInt(localStorage.getItem("bst_pattern_failures") || "0", 10) || 0;
  var patternLockUntil = parseInt(localStorage.getItem("bst_pattern_lock_until") || "0", 10) || 0;
  var isDarkMode = localStorage.getItem("bst_dark_mode") !== "false";
  var isSavedMarkDelMode = false;
  var isPrivMarkDelMode = false;
  var isLockMarkRestMode = false;
  var isCatMarkDelMode = false;

  /* 30 VIP THEMES PALETTES */
  var vipThemes = [
    { name: "Arctic Frost", bg: "#05121a", panel: "linear-gradient(145deg, #17242c, #05121a)", card: "linear-gradient(145deg, #1f2c34, #0d1a22)", btn: "linear-gradient(135deg, #27343c, #0b1820)", header: "linear-gradient(115deg, #055982 0%, #0ea5e9 52%, #7dd3fc 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(14, 165, 233, 0.20), transparent 45%), linear-gradient(145deg, #17242c, #05121a)" },
    { name: "Cyber Violet", bg: "#080614", panel: "linear-gradient(145deg, #1a1826, #080614)", card: "linear-gradient(145deg, #22202e, #100e1c)", btn: "linear-gradient(135deg, #2a2836, #0e0c1a)", header: "linear-gradient(115deg, #4c14a8 0%, #8b3dff 52%, #c89cff 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(139, 61, 255, 0.20), transparent 45%), linear-gradient(145deg, #1a1826, #080614)" },
    { name: "Emerald Pulse", bg: "#05120d", panel: "linear-gradient(145deg, #17241f, #05120d)", card: "linear-gradient(145deg, #1f2c27, #0d1a15)", btn: "linear-gradient(135deg, #27342f, #0b1813)", header: "linear-gradient(115deg, #025c3b 0%, #05a66b 52%, #5ce8b3 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(5, 166, 107, 0.20), transparent 45%), linear-gradient(145deg, #17241f, #05120d)" },
    { name: "Cobalt Sapphire", bg: "#060c1c", panel: "linear-gradient(145deg, #181e2e, #060c1c)", card: "linear-gradient(145deg, #202636, #0e1424)", btn: "linear-gradient(135deg, #282e3e, #0c1222)", header: "linear-gradient(115deg, #0c3599 0%, #1d63ff 52%, #7aa6ff 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(29, 99, 255, 0.20), transparent 45%), linear-gradient(145deg, #181e2e, #060c1c)" },
    { name: "Crimson Velvet", bg: "#14060a", panel: "linear-gradient(145deg, #26181c, #14060a)", card: "linear-gradient(145deg, #2e2024, #1c0e12)", btn: "linear-gradient(135deg, #36282c, #1a0c10)", header: "linear-gradient(115deg, #820924 0%, #e11d48 52%, #ff7a96 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(225, 29, 72, 0.20), transparent 45%), linear-gradient(145deg, #26181c, #14060a)" },
    { name: "Oceanic Cyan", bg: "#04121a", panel: "linear-gradient(145deg, #16242c, #04121a)", card: "linear-gradient(145deg, #1e2c34, #0c1a22)", btn: "linear-gradient(135deg, #26343c, #0a1820)", header: "linear-gradient(115deg, #035c78 0%, #06a8d8 52%, #6be0ff 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(6, 168, 216, 0.20), transparent 45%), linear-gradient(145deg, #16242c, #04121a)" },
    { name: "Champagne Gold", bg: "#141005", panel: "linear-gradient(145deg, #262217, #141005)", card: "linear-gradient(145deg, #2e2a1f, #1c180d)", btn: "linear-gradient(135deg, #363227, #1a160b)", header: "linear-gradient(115deg, #7a5400 0%, #d99b06 52%, #ffd76e 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(217, 155, 6, 0.20), transparent 45%), linear-gradient(145deg, #262217, #141005)" },
    { name: "Graphite Titanium", bg: "#0b0e14", panel: "linear-gradient(145deg, #1d2026, #0b0e14)", card: "linear-gradient(145deg, #25282e, #13161c)", btn: "linear-gradient(135deg, #2d3036, #11141a)", header: "linear-gradient(115deg, #334155 0%, #64748b 52%, #b8c7db 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(100, 116, 139, 0.20), transparent 45%), linear-gradient(145deg, #1d2026, #0b0e14)" },
    { name: "Teal Mirage", bg: "#041413", panel: "linear-gradient(145deg, #162625, #041413)", card: "linear-gradient(145deg, #1e2e2d, #0c1c1b)", btn: "linear-gradient(135deg, #263635, #0a1a19)", header: "linear-gradient(115deg, #06524b 0%, #0d9488 52%, #5eead4 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(13, 148, 136, 0.20), transparent 45%), linear-gradient(145deg, #162625, #041413)" },
    { name: "Magenta Neon", bg: "#140516", panel: "linear-gradient(145deg, #261728, #140516)", card: "linear-gradient(145deg, #2e1f30, #1c0d1e)", btn: "linear-gradient(135deg, #362738, #1a0b1c)", header: "linear-gradient(115deg, #7a096c 0%, #d91cc2 52%, #ff7ef0 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(217, 28, 194, 0.20), transparent 45%), linear-gradient(145deg, #261728, #140516)" },
    { name: "Lime Horizon", bg: "#0b1405", panel: "linear-gradient(145deg, #1d2617, #0b1405)", card: "linear-gradient(145deg, #252e1f, #131c0d)", btn: "linear-gradient(135deg, #2d3627, #111a0b)", header: "linear-gradient(115deg, #366604 0%, #65b80d 52%, #b5f065 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(101, 184, 13, 0.20), transparent 45%), linear-gradient(145deg, #1d2617, #0b1405)" },
    { name: "Tangerine Flare", bg: "#170905", panel: "linear-gradient(145deg, #291b17, #170905)", card: "linear-gradient(145deg, #31231f, #1f110d)", btn: "linear-gradient(135deg, #392b27, #1d0f0b)", header: "linear-gradient(115deg, #8a2306 0%, #f24e1e 52%, #ff9b7d 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(242, 78, 30, 0.20), transparent 45%), linear-gradient(145deg, #291b17, #170905)" },
    { name: "Indigo Royal", bg: "#080a1f", panel: "linear-gradient(145deg, #1a1c31, #080a1f)", card: "linear-gradient(145deg, #222439, #101227)", btn: "linear-gradient(135deg, #2a2c41, #0e1025)", header: "linear-gradient(115deg, #272094 0%, #4f46e5 52%, #9d97ff 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(79, 70, 229, 0.20), transparent 45%), linear-gradient(145deg, #1a1c31, #080a1f)" },
    { name: "Rose Quartz", bg: "#170610", panel: "linear-gradient(145deg, #291822, #170610)", card: "linear-gradient(145deg, #31202a, #1f0e18)", btn: "linear-gradient(135deg, #392832, #1d0c16)", header: "linear-gradient(115deg, #7d0d3f 0%, #db2777 52%, #ff85bc 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(219, 39, 119, 0.20), transparent 45%), linear-gradient(145deg, #291822, #170610)" },
    { name: "Arctic Frost", bg: "#05121a", panel: "linear-gradient(145deg, #17242c, #05121a)", card: "linear-gradient(145deg, #1f2c34, #0d1a22)", btn: "linear-gradient(135deg, #27343c, #0b1820)", header: "linear-gradient(115deg, #055982 0%, #0ea5e9 52%, #7dd3fc 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(14, 165, 233, 0.20), transparent 45%), linear-gradient(145deg, #17242c, #05121a)" },
    { name: "Bronze Luxe", bg: "#140c07", panel: "linear-gradient(145deg, #261e19, #140c07)", card: "linear-gradient(145deg, #2e2621, #1c140f)", btn: "linear-gradient(135deg, #362e29, #1a120d)", header: "linear-gradient(115deg, #663614 0%, #b86b35 52%, #f0b486 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(184, 107, 53, 0.20), transparent 45%), linear-gradient(145deg, #261e19, #140c07)" },
    { name: "Amethyst Dusk", bg: "#11071c", panel: "linear-gradient(145deg, #23192e, #11071c)", card: "linear-gradient(145deg, #2b2136, #190f24)", btn: "linear-gradient(135deg, #33293e, #170d22)", header: "linear-gradient(115deg, #5e2199 0%, #a855f7 52%, #d8b4fe 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(168, 85, 247, 0.20), transparent 45%), linear-gradient(145deg, #23192e, #11071c)" },
    { name: "Jade Dynasty", bg: "#05140e", panel: "linear-gradient(145deg, #172620, #05140e)", card: "linear-gradient(145deg, #1f2e28, #0d1c16)", btn: "linear-gradient(135deg, #273630, #0b1a14)", header: "linear-gradient(115deg, #066646 0%, #10b981 52%, #6ee7b7 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(16, 185, 129, 0.20), transparent 45%), linear-gradient(145deg, #172620, #05140e)" },
    { name: "Scarlet Ruby", bg: "#170507", panel: "linear-gradient(145deg, #291719, #170507)", card: "linear-gradient(145deg, #311f21, #1f0d0f)", btn: "linear-gradient(135deg, #392729, #1d0b0d)", header: "linear-gradient(115deg, #7a0e0e 0%, #dc2626 52%, #fca5a5 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(220, 38, 38, 0.20), transparent 45%), linear-gradient(145deg, #291719, #170507)" },
    { name: "Azure Sky", bg: "#06101f", panel: "linear-gradient(145deg, #182231, #06101f)", card: "linear-gradient(145deg, #202a39, #0e1827)", btn: "linear-gradient(135deg, #283241, #0c1625)", header: "linear-gradient(115deg, #123482 0%, #2563eb 52%, #93c5fd 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(37, 99, 235, 0.20), transparent 45%), linear-gradient(145deg, #182231, #06101f)" },
    { name: "Marigold Glow", bg: "#171004", panel: "linear-gradient(145deg, #292216, #171004)", card: "linear-gradient(145deg, #312a1e, #1f180c)", btn: "linear-gradient(135deg, #393226, #1d160a)", header: "linear-gradient(115deg, #8c5700 0%, #f59e0b 52%, #fcd34d 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(245, 158, 11, 0.20), transparent 45%), linear-gradient(145deg, #292216, #171004)" },
    { name: "Orchid Pulse", bg: "#150719", panel: "linear-gradient(145deg, #27192b, #150719)", card: "linear-gradient(145deg, #2f2133, #1d0f21)", btn: "linear-gradient(135deg, #37293b, #1b0d1f)", header: "linear-gradient(115deg, #6b0e78 0%, #c026d3 52%, #f0abfc 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(192, 38, 211, 0.20), transparent 45%), linear-gradient(145deg, #27192b, #150719)" },
    { name: "Mint Aurora", bg: "#041614", panel: "linear-gradient(145deg, #162826, #041614)", card: "linear-gradient(145deg, #1e302e, #0c1e1c)", btn: "linear-gradient(135deg, #263836, #0a1c1a)", header: "linear-gradient(115deg, #09665c 0%, #14b8a6 52%, #99f6e4 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(20, 184, 166, 0.20), transparent 45%), linear-gradient(145deg, #162826, #041614)" },
    { name: "Coral Sunset", bg: "#170907", panel: "linear-gradient(145deg, #291b19, #170907)", card: "linear-gradient(145deg, #312321, #1f110f)", btn: "linear-gradient(135deg, #392b29, #1d0f0d)", header: "linear-gradient(115deg, #942437 0%, #fb7185 52%, #fecdd3 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(251, 113, 133, 0.20), transparent 45%), linear-gradient(145deg, #291b19, #170907)" },
    { name: "Electric Periwinkle", bg: "#090b21", panel: "linear-gradient(145deg, #1b1d33, #090b21)", card: "linear-gradient(145deg, #23253b, #111329)", btn: "linear-gradient(135deg, #2b2d43, #0f1127)", header: "linear-gradient(115deg, #31349c 0%, #6366f1 52%, #c7d2fe 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(99, 102, 241, 0.20), transparent 45%), linear-gradient(145deg, #1b1d33, #090b21)" },
    { name: "Chartreuse VIP", bg: "#0e1604", panel: "linear-gradient(145deg, #202816, #0e1604)", card: "linear-gradient(145deg, #28301e, #161e0c)", btn: "linear-gradient(135deg, #303826, #141c0a)", header: "linear-gradient(115deg, #487306 0%, #84cc16 52%, #d9f99d 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(132, 204, 22, 0.20), transparent 45%), linear-gradient(145deg, #202816, #0e1604)" },
    { name: "Cerulean Depth", bg: "#04111c", panel: "linear-gradient(145deg, #16232e, #04111c)", card: "linear-gradient(145deg, #1e2b36, #0c1924)", btn: "linear-gradient(135deg, #26333e, #0a1722)", header: "linear-gradient(115deg, #01486e 0%, #0284c7 52%, #7dd3fc 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(2, 132, 199, 0.20), transparent 45%), linear-gradient(145deg, #16232e, #04111c)" },
    { name: "Plum Royale", bg: "#140717", panel: "linear-gradient(145deg, #261929, #140717)", card: "linear-gradient(145deg, #2e2131, #1c0f1f)", btn: "linear-gradient(135deg, #362939, #1a0d1d)", header: "linear-gradient(115deg, #52168a 0%, #9333ea 52%, #d8b4fe 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(147, 51, 234, 0.20), transparent 45%), linear-gradient(145deg, #261929, #140717)" },
    { name: "Copper Ember", bg: "#160a06", panel: "linear-gradient(145deg, #281c18, #160a06)", card: "linear-gradient(145deg, #302420, #1e120e)", btn: "linear-gradient(135deg, #382c28, #1c100c)", header: "linear-gradient(115deg, #822c02 0%, #ea580c 52%, #fdba74 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(234, 88, 12, 0.20), transparent 45%), linear-gradient(145deg, #281c18, #160a06)" },
    { name: "Aqua Matrix", bg: "#04151a", panel: "linear-gradient(145deg, #16272c, #04151a)", card: "linear-gradient(145deg, #1e2f34, #0c1d22)", btn: "linear-gradient(135deg, #26373c, #0a1b20)", header: "linear-gradient(115deg, #036375 0%, #06b6d4 52%, #a5f3fc 100%)", footer: "radial-gradient(circle at 0% 0%, rgba(6, 182, 212, 0.20), transparent 45%), linear-gradient(145deg, #16272c, #04151a)" }
  ];

  var vipThemeAccents = [
    { accent: "#0ea5e9", light: "#7dd3fc", dark: "#055982", rgb: "14, 165, 233" },
    { accent: "#8b3dff", light: "#c89cff", dark: "#4c14a8", rgb: "139, 61, 255" },
    { accent: "#05a66b", light: "#5ce8b3", dark: "#025c3b", rgb: "5, 166, 107" },
    { accent: "#1d63ff", light: "#7aa6ff", dark: "#0c3599", rgb: "29, 99, 255" },
    { accent: "#e11d48", light: "#ff7a96", dark: "#820924", rgb: "225, 29, 72" },
    { accent: "#06a8d8", light: "#6be0ff", dark: "#035c78", rgb: "6, 168, 216" },
    { accent: "#d99b06", light: "#ffd76e", dark: "#7a5400", rgb: "217, 155, 6" },
    { accent: "#64748b", light: "#b8c7db", dark: "#334155", rgb: "100, 116, 139" },
    { accent: "#0d9488", light: "#5eead4", dark: "#06524b", rgb: "13, 148, 136" },
    { accent: "#d91cc2", light: "#ff7ef0", dark: "#7a096c", rgb: "217, 28, 194" },
    { accent: "#65b80d", light: "#b5f065", dark: "#366604", rgb: "101, 184, 13" },
    { accent: "#f24e1e", light: "#ff9b7d", dark: "#8a2306", rgb: "242, 78, 30" },
    { accent: "#4f46e5", light: "#9d97ff", dark: "#272094", rgb: "79, 70, 229" },
    { accent: "#db2777", light: "#ff85bc", dark: "#7d0d3f", rgb: "219, 39, 119" },
    { accent: "#0ea5e9", light: "#7dd3fc", dark: "#055982", rgb: "14, 165, 233" },
    { accent: "#b86b35", light: "#f0b486", dark: "#663614", rgb: "184, 107, 53" },
    { accent: "#a855f7", light: "#d8b4fe", dark: "#5e2199", rgb: "168, 85, 247" },
    { accent: "#10b981", light: "#6ee7b7", dark: "#066646", rgb: "16, 185, 129" },
    { accent: "#dc2626", light: "#fca5a5", dark: "#7a0e0e", rgb: "220, 38, 38" },
    { accent: "#2563eb", light: "#93c5fd", dark: "#123482", rgb: "37, 99, 235" },
    { accent: "#f59e0b", light: "#fcd34d", dark: "#8c5700", rgb: "245, 158, 11" },
    { accent: "#c026d3", light: "#f0abfc", dark: "#6b0e78", rgb: "192, 38, 211" },
    { accent: "#14b8a6", light: "#99f6e4", dark: "#09665c", rgb: "20, 184, 166" },
    { accent: "#fb7185", light: "#fecdd3", dark: "#942437", rgb: "251, 113, 133" },
    { accent: "#6366f1", light: "#c7d2fe", dark: "#31349c", rgb: "99, 102, 241" },
    { accent: "#84cc16", light: "#d9f99d", dark: "#487306", rgb: "132, 204, 22" },
    { accent: "#0284c7", light: "#7dd3fc", dark: "#01486e", rgb: "2, 132, 199" },
    { accent: "#9333ea", light: "#d8b4fe", dark: "#52168a", rgb: "147, 51, 234" },
    { accent: "#ea580c", light: "#fdba74", dark: "#822c02", rgb: "234, 88, 12" },
    { accent: "#06b6d4", light: "#a5f3fc", dark: "#036375", rgb: "6, 182, 212" }
  ];

  function applyTheme(idx) {
    currentThemeIdx = idx;
    localStorage.setItem("bst_theme_idx", idx);
    var t = vipThemes[idx - 1];
    var ac = vipThemeAccents[idx - 1] || vipThemeAccents[0];
    if (!t) { idx = 1; currentThemeIdx = 1; t = vipThemes[0]; ac = vipThemeAccents[0]; }

    document.documentElement.style.setProperty('--accent', ac.accent);
    document.documentElement.style.setProperty('--accent-light', ac.light);
    document.documentElement.style.setProperty('--accent-dark', ac.dark);
    document.documentElement.style.setProperty('--accent-rgb', ac.rgb);

    if (!isDarkMode) {
      document.documentElement.style.setProperty('--header-bg', t.header);
      var themeIdxSpanLight = document.getElementById("theme-index");
      if (themeIdxSpanLight) themeIdxSpanLight.textContent = idx;
      return;
    }

    document.documentElement.style.setProperty('--bg', t.bg);
    document.documentElement.style.setProperty('--panel-bg', t.panel);
    document.documentElement.style.setProperty('--card-bg', t.card);
    document.documentElement.style.setProperty('--btn-bg', t.btn);
    document.documentElement.style.setProperty('--header-bg', t.header);
    document.documentElement.style.setProperty('--footer-bg', t.footer);

    var themeIdxSpan = document.getElementById("theme-index");
    if (themeIdxSpan) themeIdxSpan.textContent = idx;
  }

  function applyDarkMode() {
    var dmStatus = document.getElementById("darkmode-status");
    if (isDarkMode) {
      document.body.classList.remove("light-mode");
      if (dmStatus) dmStatus.textContent = "On";
      applyTheme(currentThemeIdx);
    } else {
      document.body.classList.add("light-mode");
      if (dmStatus) dmStatus.textContent = "Off";
      document.documentElement.style.removeProperty('--bg');
      document.documentElement.style.removeProperty('--panel-bg');
      document.documentElement.style.removeProperty('--card-bg');
      document.documentElement.style.removeProperty('--btn-bg');
      document.documentElement.style.removeProperty('--footer-bg');
      applyTheme(currentThemeIdx);
    }
    localStorage.setItem("bst_dark_mode", isDarkMode);
  }

  /* URL & View State Manager */
  var urlParams = new URLSearchParams(window.location.search);
  var savedViewState = {};
  try { savedViewState = JSON.parse(sessionStorage.getItem("bst_current_view_state") || "{}"); } catch (_) {}
  var initialView = urlParams.get("view") || savedViewState.view || "home";
  var initialPage = parseInt(urlParams.get("page") || savedViewState.page, 10) || 1;
  var initialSearch = urlParams.get("q") || savedViewState.q || "";

  /* DRAWER MENU */
  var menuToggle = document.getElementById("bst-menu-toggle");
  var drawer = document.getElementById("bst-drawer");
  var drawerClose = document.getElementById("bst-drawer-close");
  var overlay = document.getElementById("bst-overlay");

  var bstMenuTrapOn = false;
  function closeMenuOnly() {
    if (drawer) drawer.classList.remove("open");
    if (overlay) overlay.classList.remove("active");
    bstMenuTrapOn = false;
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "bst-menu-close" }, "*");
      }
    } catch (e) {}
  }

  function toggleMenu() {
    var willOpen = !drawer.classList.contains("open");
    drawer.classList.toggle("open");
    overlay.classList.toggle("active");
    if (willOpen) {
      bstMenuTrapOn = true;
      try {
        var base = window.location.pathname + (window.location.search || "");
        window.history.pushState({ bstMenuTrap: 1 }, "", base + "#menu");
      } catch (e0) {}
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: "bst-menu-open" }, "*");
        }
      } catch (e1) {}
    } else {
      bstMenuTrapOn = false;
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: "bst-menu-close" }, "*");
        }
      } catch (e2) {}
    }
  }

  menuToggle.addEventListener("click", toggleMenu);
  drawerClose.addEventListener("click", toggleMenu);
  overlay.addEventListener("click", toggleMenu);

  /* WEBSITE DATA
     Har tool mein apkUrl set karo:
     - "#" = abhi koi APK link nahi (button click pe kuch nahi hoga)
     - "https://example.com/app.apk" = real APK / Play Store / download link
     Example:
     { title: "...", url: "https://...", views: 1000, online: 500, active: 200, imgUrl: "...", apkUrl: "https://github.com/Israrlab/Tool-hub/releases/download/Israr-lab-v.01/1-israr.tool.zone.scrolling.text.generator_1.0.0.apk" },
  */
  var originalItems = [
    { title: "Carrom Pool Aim Line Best Tricks Guide", url: "https://www.technoisrar.in/2026/12/%20carrom-pool-aim-line-best-tricks-guide.html", views: 18500, online: 9400, active: 6800, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjs7Gxv1rst1UbS3LYC3tyWbKfB7bxWgimxe_IfjCL5-hOHtBK9aS9y8su7s-uuUN-jO7WSkcUNRw88tCSv_WySxvaF2ZWdW6LbEqZTCpz-bKFrhx4JVjnNR1Wq1CYUPAtca7l8PcHYgfpyndB2Xhgkuj0BG6X2tbaFliIq8-NL8HBrKZqAtQAY_GS1Zxo/s1920/122963.webp", apkUrl: "https://www.technoisrar.in/2026/12/%20carrom-pool-aim-line-best-tricks-guide.html" },
    { title: "Carrom Pool Aim Hack Latest Version", url: "https://www.technoisrar.in/2026/12/carrom-pool-aim-hack-latest-version.html", views: 22400, online: 11200, active: 8100, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjYV4Tnwk9El1d6Cfb5lHvMYTdI1rKv6cCwNPoqDxbRclKnyo17-xyPPRxxfaD47EcJz6-g-sfk6CF4lZSHuZKH0CxtHEsQg7xyDliBv6bC06JasdMvca_zV0shNoSabs2LTHfAxUgQjFj57PXwapbBVNYpD0za8yKYy2QxWHI1WUZOpkDC9Q6z_ZxD76k/s1109/121812.webp", apkUrl: "https://www.technoisrar.in/2026/12/carrom-pool-aim-hack-latest-version.html" },
    { title: "Carrom Pool Aim Hack Latest Version 2026", url: "https://www.technoisrar.in/2026/12/carrom-pool-aim-hack-latest-version-2026.html", views: 26100, online: 13400, active: 9500, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgKi15JgNOVkKou2tc7fEZvwpl4rtVtVNZp5AG5b7bXAeZfF8eG0GuWuui7CDrxPEgg-ebMS5fucHJZ78izrLHyrTi9lrmDK7T60mYMV8aOdk3hvSjKEDQW9Pw4MtTi6JyWp0rfdwXRoZnliHmXLoG-K5QRoM3Yq3EOTKLHHVypdCpcxyeqdXrmkzh5_dw/s2688/121825.jpg", apkUrl: "https://www.technoisrar.in/2026/12/carrom-pool-aim-hack-latest-version-2026.html" },
    { title: "8 Ball Pool Mod Menu Aim Hack Free", url: "https://www.technoisrar.in/2026/10/8-ball-pool-mod-menu-aim-hack-free.html", views: 19800, online: 9800, active: 7200, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhk94k4-9kdKq6aq-BL6BWKmI4jLquvP1weqOp4NV8SNuNv9_UJ_4-586SfEwIl20jN3BjUtsrGIoxBsg2EGbw85ZDPOMVzvOjpA9RNlOzsepbDh3JGkHckUo2Jf3Lq8KobpDb-izkVuFGjkYF-uW7STJbPu7UfOg3H2Ivf4dmJrasAn9lfwEPKMv0W8q0/s1952/102242.jpg", apkUrl: "https://www.technoisrar.in/2026/10/8-ball-pool-mod-menu-aim-hack-free.html" },
    { title: "Carrom Pool Aim Hack Lifetime Free HW Mods Kaise Use Kare", url: "https://www.technoisrar.in/2026/10/carrom-pool-aim-hack-lifetime-free-hw-mods-kaise-use-kare.html", views: 17300, online: 8900, active: 6400, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhk94k4-9kdKq6aq-BL6BWKmI4jLquvP1weqOp4NV8SNuNv9_UJ_4-586SfEwIl20jN3BjUtsrGIoxBsg2EGbw85ZDPOMVzvOjpA9RNlOzsepbDh3JGkHckUo2Jf3Lq8KobpDb-izkVuFGjkYF-uW7STJbPu7UfOg3H2Ivf4dmJrasAn9lfwEPKMv0W8q0/s1952/102242.jpg", apkUrl: "https://www.technoisrar.in/2026/10/carrom-pool-aim-hack-lifetime-free-hw-mods-kaise-use-kare.html" },
    { title: "Carrom Pool Aim Line Guide", url: "https://www.technoisrar.in/2026/10/carrom-pool-aim-line-guide.html", views: 15900, online: 7800, active: 5600, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhSjL7TkzxqjI8ptzVqVRUQkxStlOB-5Fn9X8Rwn1oor8zh8crmXQIY6Hfe84fc0b7Azy0A6o8qA3B6Hqnvub8v6vFu3vJkLenWkc2AqjUIK0y7oK99JLmvB6y2qO-1Q9fVH-nc5jBExCwg6CxJpwI7N2O4hTOOGY3cBDBU7LFc3RZBc-xzuakrs2Jmw_Y/s1920/99478.jpg", apkUrl: "https://www.technoisrar.in/2026/10/carrom-pool-aim-line-guide.html" },
    { title: "EV Loader Carrom Pool Auto Aim", url: "https://www.technoisrar.in/2026/10/ev-loader-carrom-pool-auto-aim.html", views: 14600, online: 7200, active: 5100, imgUrl: "https://i.imgur.com/wXz8Rjg.jpeg", apkUrl: "https://www.technoisrar.in/2026/10/ev-loader-carrom-pool-auto-aim.html" },
    { title: "Kuro Engine New Hack Free Trial Full Setup", url: "https://www.technoisrar.in/2026/10/kuro-engine-new-hack-free-trial-full-setup.html", views: 21200, online: 10500, active: 7600, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEja8JV2mnrLo60zkUdCi5oDL7BYLCHAGGkvgx49dH3cefUL8JbOeuDcR3hFqz27npHAbY3UaSHBHi1tbzXUNcRgOFo40SxqDeaNRiI-zGA6ujBpHXqMfDSGdQ7x1i3JoKjyHthtV5YLQK4u9DhUJrODIgFlrVmgsAIGj1XER8RyQ4OJPIquitz2pbaE7YY/s1672/98630.jpg", apkUrl: "https://www.technoisrar.in/2026/10/kuro-engine-new-hack-free-trial-full-setup.html" },
    { title: "Aim Engine Kaise Connect Kare Carrom Pool Hindi", url: "https://www.technoisrar.in/2026/10/aim-engine-kaise-connect-kare-carrom-pool-hindi.html", views: 16800, online: 8400, active: 6100, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhWaxPcD5w364ZklKfO7s4GP3kqKnsVOJdXinqMK6QKNz4c0X3h_qc7gXnkGOCR6BP9h1XkEd4_Lf-5ZR8QVdtTkwYOnbzAF8JhpOQLGm8pP6a6MrB3JFhvfpvsTx6wHggSff_CpCDbUEoc_LVuSYobmljvOyTJiihsPdl9fS2m18hyphenhypheneaejSeeLs-5rgRY/s2048/98065.jpg", apkUrl: "https://www.technoisrar.in/2026/10/aim-engine-kaise-connect-kare-carrom-pool-hindi.html" },
    { title: "AimAI Engine App Kya Hai Carrom Pool Connect Kaise Kare", url: "https://www.technoisrar.in/2026/10/aimai-engine-app-kya-hai-carrom-pool-connect-kaise-kare.html", views: 15400, online: 7600, active: 5500, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgHlacDO3F5Bx31vv9t1v9Dl7_ZI2WPxLP7tRNmMKkLRzjrcetXWuZrqszkbg4vGM_zbiJn72DTqqfgdYxhksIAeaijO_T6nxgqIMxCU0wJp-Rs1Qy9zpz5XoAJ0yey0Bj-tJhhXSlDs01n575lX_USLfSpM__qBH41uNLmRBTa9bGai8ldto_rmitwdxA/s1672/98060.jpg", apkUrl: "https://www.technoisrar.in/2026/10/aimai-engine-app-kya-hai-carrom-pool-connect-kaise-kare.html" },
    { title: "Carrom Pool Version 19.5.2 Download", url: "https://www.technoisrar.in/2026/10/carrom-pool-version-19-5-2-download.html", views: 24300, online: 12100, active: 8900, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjWZj_XGxhh_ucSwXP15PI8zo0iHtIRQ455sMHcSpzdrVaHdF0jAbr9agYQ0nWpcsBZnqAVRBVblBTKfNbPPClNcb1o_pS3wnIlZgsuRa16jZKd9hkBj79AEmduHm5WOOCsP54hxMu2tFbDBIY_eyFnLUqoIY1wzIv7i-_O7ZhkLuuG8a8wiHXsz6lpKFk/s1672/97781.jpg", apkUrl: "https://www.technoisrar.in/2026/10/carrom-pool-version-19-5-2-download.html" },
    { title: "How To Use Aim Engine Carrom Pool", url: "https://www.technoisrar.in/2026/10/how-to-use-aim-engine-carrom.html", views: 18200, online: 9100, active: 6700, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjTsaQxnrxDXfxvlzXPG2x8gqVMRev1Em23j5EUpT7S2cZvG-_nRSZeJfV_ciha3RC8sFUqL6bp5nHmEhXMKecElbCYS_Z5y29Z9q4oUGLNPaQ2YiLxczJQ2Wwh5-_4eBQMAjA-GzBA281HEMV14AfNzi5-ZyZHREpG-E7oBjcs2xiTMsM7y-GRMa46dVA/s1672/88731.jpg", apkUrl: "https://www.technoisrar.in/2026/10/how-to-use-aim-engine-carrom.html" },
    { title: "Carrom Pool Winning Tips Hindi", url: "https://www.technoisrar.in/2026/10/carrom-pool-winning-tips-hindi.html", views: 13900, online: 6900, active: 4900, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhwt3AiErQ6sYjruvsgFImNEAIGRUjji4jAUFS7fCabWylYToLtz4QiZ6C-fPFj26jZ-Nxmd6aOUOQEgwCS5N8p5xHKYosxNIHzf-6i0FXsi9Qoa1CKkF15jfF6JgdZAemO90KGQqhwRTtFrYim1Xc8wgSJeFwcZmzuJJySYjynj_xU3IS0wF6B9fKcsVU/s1671/88229.jpg", apkUrl: "https://www.technoisrar.in/2026/10/carrom-pool-winning-tips-hindi.html" },
    { title: "Carrom Pool Aim Line Kaise Connect Kare", url: "https://www.technoisrar.in/2026/10/carrom-pool-aim-line-kaise-connect-kare.html", views: 16500, online: 8200, active: 5900, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiYEpC14ArVcNCpqgRdeioNGIri6KHfmdTEM3TZ1lPkIMwABC0-Bsn2Dn9bZUkyxNEwew5AExHKOoQ7pR9ouSS3tOBPhIoCPQQU2lszkfROXgCEjGO2VHly3WkC7SR2ILYEJWdgrxtgamfEI-7o0EQEsDVkjiLiyS5VNgtmbi95VDAMAOgVoIWkhhmEzIM/s1357/87514.jpg", apkUrl: "https://www.technoisrar.in/2026/10/carrom-pool-aim-line-kaise-connect-kare.html" },
    { title: "Carrom Pool AimAI Auto Aim Guide", url: "https://www.technoisrar.in/2026/10/carrom-pool-aimaI-auto-aim-guide.html", views: 17700, online: 8800, active: 6300, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgPncDGyZs9hEn9aigM84PBXf8RXx16kDpE090yORnCsQo4LKzqK1QvwkItAuFMkBsupMkLcLFWKNXdwMU8aBmXZB1928T2hpw-688irlvB05zDU4mS4qihuJ9b5nQ0uRMmszoMkIODxbq9wsQLMrNauHFDTjnzaRRBMcyRPN9C0_QZ6r6rsLd2m06gHF0/s1672/87052.jpg", apkUrl: "https://www.technoisrar.in/2026/10/carrom-pool-aimaI-auto-aim-guide.html" },
    { title: "Carrom Pool Installer App Kaise Use Kare", url: "https://www.technoisrar.in/2026/10/carrom-pool-installer-app-kaise-use-kare.html", views: 14800, online: 7300, active: 5200, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgZsy5OeNfHYIiQVhAFPmXzJuI-hgZlsNUKlZ91ykEvK611wl4d04k9IBQvDIGOORETMKB4EGxtzncVH5aJXC1wosTkJAcNIeCTRz6bk0jRiAKwve1VmwGpi2onHuP3trb-EtnMkDJBgUZ1s7cN_UOZmHQA9twq_uImrYy_T3U8RUE1aypPTcECPzuxiWg/s1672/87128.jpg", apkUrl: "https://www.technoisrar.in/2026/10/carrom-pool-installer-app-kaise-use-kare.html" },
    { title: "Carrom Pool Aim Assist Engine Use Guide", url: "https://www.technoisrar.in/2026/10/carrom-pool-aim-assist-engine-use-guide.html", views: 15200, online: 7500, active: 5400, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiH5rASBMna4_lR2JqUWNS-GCGtogN7Kwp9l8XJnGBn1GH0r2Bm7CojvIg9z-16dOcindy4msDNA1WTuChNjpygqPPXqmYVSrrRmXBxCIex4jxkoDinyEQ45fiABPOf92ASvnZfMr-BlMoacMBzCTAyRWFygyUxsBF1NKOk5RyT30RylFTgHZSEw1i8q-Y/s1354/85185.jpg", apkUrl: "https://www.technoisrar.in/2026/10/carrom-pool-aim-assist-engine-use-guide.html" },
    { title: "FixaMods Pro Edition Carrom Pool Guide", url: "https://www.technoisrar.in/2026/10/fixamods-pro-edition-carrom-pool-guide.html", views: 16100, online: 8000, active: 5800, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgXYysqjUqScZZELI1hyphenhyphenOu0H7aO5lrTZ44_aVBN9avsVKgD2L3RczUotLwMonfj-l0ncOmronhEGm3N0Phipr1JtUcm2HcM-bAMh5RU8UHeA8Ny7CkA5oEtyziv_8emXNnve4XLxi0BO0RvD4PuAYktLjvVoRB02rcJzOkK5eTBGuGCnHm6J5sD7i2tmwU/s1359/85213.jpg", apkUrl: "https://www.technoisrar.in/2026/10/fixamods-pro-edition-carrom-pool-guide.html" },
    { title: "Carrom Pool Auto Play Hack Guide", url: "https://www.technoisrar.in/2026/09/carrom-pool-auto-play-hack-guide.html", views: 19500, online: 9700, active: 7100, imgUrl: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh3Hh0lK4sArwUUBp9RfUA1WTSSXP9vOGfTIJlNy_T85ObP2KOaqZeBAuiedj2LfXrNNM9wjccNkPpeTEAcybC4s0Xy8cQnPGgQtg4f4Evd9Cer3wF_IBXqzqmUQJRand5TybMuTXFkwI-76-z_4GUrDRVUcgLO0hxzhKbFcJFnXgWDeLY7kdXs-dTjpoo/s1359/83196.webp", apkUrl: "https://www.technoisrar.in/2026/09/carrom-pool-auto-play-hack-guide.html" }
  ];


  var romanIntros = [
    "Hello doston kaise ho, agar aap bhi chahte hain free tool use karna to ",
    "Kya aap apna kaam fast karna chahte hain? Aaj hi try karein ",
    "Bina kisi charge ke smart kaam ke liye banaya gaya hai ",
    "Har creator aur blogger ke liye best choice hai ",
    "Aasan steps aur fast result ke saath ab aap chala sakte hain ",
    "Apne daily kaam ko aur behtar banane ke liye open karein "
  ];
  function makeToolMarqueeText(item, idx) {
    var raw = (item && item.marquee) ? String(item.marquee).trim() : "";
    if (!raw) {
      var seed = (typeof idx === "number" ? idx : String(item && item.title || "").length);
      var intro = romanIntros[Math.abs(seed) % romanIntros.length];
      var t = (item && item.title) ? String(item.title) : "Free Tool";
      var shortName = t.split(/[\u2013\u2014|:-]/)[0].trim();
      if (shortName.length > 26) shortName = shortName.slice(0, 26).trim();
      raw = intro + shortName + " bilkul free.";
    }
    if (raw.length > 70) raw = raw.slice(0, 70).trim();
    return raw;
  }
  originalItems.forEach(function(item, idx) {
    if (!item.marquee) item.marquee = makeToolMarqueeText(item, idx);
  });

  /* APPS TAB DATA (50 cards):
     Jab bhi kisi app ko live karna ho, bas niche wale object me:
     title, url, imgUrl, apkUrl, newUsers, active, todayViews bhar do.
     Khali chhodne par thumbnail ki jagah "Coming Soon" dikhega aur koi date/countdown nahi aayega. */
  var currentSection = "game";
  var appItems = [];
  for (var _ai = 1; _ai <= 50; _ai++) {
    appItems.push({
      id: "app-" + _ai,
      title: "",
      url: "",
      imgUrl: "",
      apkUrl: "#",
      newUsers: 0,
      active: 0,
      todayViews: 0
    });
  }

  /* LIVE COUNTERS: New User, Active User, and Today Views all count live. */
  originalItems.forEach(function(item) {
    var seedText = String(item.url || item.title || "card");
    var seed = seedText.split("").reduce(function(sum, ch) { return (sum * 31 + ch.charCodeAt(0)) >>> 0; }, 7);
    if (typeof item.newUsers !== "number") item.newUsers = 15000 + (seed % 24000);
    if (typeof item.active !== "number") item.active = 2500 + (seed % 8500);
    if (typeof item.todayViews !== "number") item.todayViews = 15000 + (seed % 65000);
  });

  function startLiveCardCounters() {
    if (window._bstLiveCounterTimer) return;
    window._bstLiveCounterTimer = setInterval(function() {
      // Update data on all items so counts persist across pagination/sorting
      originalItems.forEach(function(item) {
        if (Math.random() < 0.35) {
          item.newUsers = (Number(item.newUsers) || 15000) + Math.floor(Math.random() * 3) + 1;
        }
        var activeDelta = Math.floor(Math.random() * 9) - 3; // slight realistic fluctuation
        item.active = Math.max(100, (Number(item.active) || 2500) + activeDelta);
        if (Math.random() < 0.65) {
          item.todayViews = (Number(item.todayViews) || 15000) + Math.floor(Math.random() * 5) + 1;
        }
      });

      if (currentSection === "apps") return;
      // Update visible cards in DOM
      document.querySelectorAll(".bst-item-container").forEach(function(card) {
        var u = card.dataset.toolUrl;
        if (!u) return;
        var matched = originalItems.find(function(it) { return it.url === u; });
        if (!matched) return;
        var newEl = card.querySelector(".new-user-val");
        var actEl = card.querySelector(".active-val");
        var todEl = card.querySelector(".today-val");
        if (newEl) newEl.textContent = Number(matched.newUsers).toLocaleString();
        if (actEl) actEl.textContent = Number(matched.active).toLocaleString();
        if (todEl) todEl.textContent = Number(matched.todayViews).toLocaleString();
      });
    }, 2000);
  }
  startLiveCardCounters();

  /* LIVE COUNTDOWN TIMERS: Different target durations per card (1 week, 1 month, 2 months, 6 months) */
  var countdownDurationsDays = [7, 30, 60, 180];
  var savedTargets = {};
  try { savedTargets = JSON.parse(localStorage.getItem("bst_card_countdown_targets_v1") || "{}"); } catch (e) { savedTargets = {}; }
  var nowTs = Date.now();
  var targetsUpdated = false;

  originalItems.forEach(function(item, idx) {
    var key = item.url || item.title || ("card_" + idx);
    var days = countdownDurationsDays[idx % countdownDurationsDays.length];
    if (!savedTargets[key] || typeof savedTargets[key] !== "number" || savedTargets[key] <= nowTs) {
      savedTargets[key] = nowTs + days * 24 * 60 * 60 * 1000;
      targetsUpdated = true;
    }
    item._countdownTarget = savedTargets[key];
  });

  if (targetsUpdated) {
    try { localStorage.setItem("bst_card_countdown_targets_v1", JSON.stringify(savedTargets)); } catch (e) {}
  }

  function formatCountdown(msLeft) {
    if (msLeft <= 0) return { text: "00:00:00:00", urgent: true };
    var totalSec = Math.floor(msLeft / 1000);
    var days = Math.floor(totalSec / 86400);
    var hrs = Math.floor((totalSec % 86400) / 3600);
    var mins = Math.floor((totalSec % 3600) / 60);
    var secs = totalSec % 60;
    var pad = function(n) { return n < 10 ? "0" + n : String(n); };
    return {
      text: pad(days) + ":" + pad(hrs) + ":" + pad(mins) + ":" + pad(secs),
      urgent: days <= 1
    };
  }

  function updateAllCountdowns() {
    var now = Date.now();
    document.querySelectorAll(".bst-card-countdown-row").forEach(function(row) {
      var u = row.dataset.toolUrl;
      var matched = originalItems.find(function(it) { return it.url === u; });
      if (!matched || !matched._countdownTarget) return;
      var res = formatCountdown(matched._countdownTarget - now);
      var txt = row.querySelector(".bst-cd-text");
      if (txt) txt.textContent = res.text;
      if (res.urgent) row.classList.add("urgent");
      else row.classList.remove("urgent");
    });
  }

  if (!window._bstCountdownTimer) {
    updateAllCountdowns();
    window._bstCountdownTimer = setInterval(updateAllCountdowns, 1000);
  }



  /* ELEMENTS */
  var grid = document.getElementById("bst-grid");
  var savedGrid = document.getElementById("saved-grid");
  var historyListEl = document.getElementById("history-list");
  var searchInput = document.getElementById("bst-search");
  var resultsInfo = document.getElementById("bst-results-info");
  var pagination = document.getElementById("bst-pagination-buttons");
  var pageInfo = document.getElementById("bst-page-info");
  var recentBtn = document.getElementById("bst-recent-btn");
  var topBtn = document.getElementById("bst-top-btn");
  var rankingBtn = document.getElementById("bst-ranking-btn");
  var activityBtn = document.getElementById("bst-activity-btn");
  var activityToolbar = document.getElementById("bst-activity-toolbar");
  var activityCountEl = document.getElementById("bst-activity-count");
  var isActivityMarkMode = false;
  var inlineLoader = document.getElementById("bst-inline-loader");
  var mainFooter = document.getElementById("main-footer");
  var searchHistoryPopup = document.getElementById("bst-search-history-popup");
  var searchSubmitBtn = document.getElementById("bst-search-submit");

  function saveCurrentSearch() {
    var word = (searchInput.value || "").trim().replace(/\s+/g, " ");
    if (!word) return;
    searchHistory = searchHistory.filter(function(savedWord){ return savedWord.toLowerCase() !== word.toLowerCase(); });
    searchHistory.unshift(word);
    searchHistory = searchHistory.slice(0, 200);
    try { localStorage.setItem("bst_search_history_v1", JSON.stringify(searchHistory)); } catch (e) {}
    renderSearchHistory();
  }

  function renderSearchHistory() {
    if (!searchHistoryPopup) return;
    searchHistoryPopup.innerHTML = '<div class="bst-search-history-heading">Recent Searches \u00b7 ' + searchHistory.length + '/200</div>';
    if (!searchHistory.length) {
      var emptySearch = document.createElement("div");
      emptySearch.className = "bst-search-history-empty";
      emptySearch.textContent = "Abhi koi search save nahi hui hai.";
      searchHistoryPopup.appendChild(emptySearch);
      return;
    }
    searchHistory.forEach(function(word) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "bst-search-history-item";
      row.setAttribute("role", "option");
      row.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 2.64-6.36L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l3 2"></path></svg>';
      var label = document.createElement("span");
      label.textContent = word;
      row.appendChild(label);
      row.addEventListener("click", function() {
        searchInput.value = word;
        searchQuery = word;
        currentPage = 1;
        updateURLState("home");
        renderPage();
        closeSearchHistory();
      });
      searchHistoryPopup.appendChild(row);
    });
  }

  function openSearchHistory() {
    if (!searchHistoryPopup) return;
    renderSearchHistory();
    searchHistoryPopup.classList.add("open");
    searchInput.setAttribute("aria-expanded", "true");
  }

  function closeSearchHistory() {
    if (!searchHistoryPopup) return;
    searchHistoryPopup.classList.remove("open");
    searchInput.setAttribute("aria-expanded", "false");
  }

  var viewHome = document.getElementById("view-home");
  var viewSaved = document.getElementById("view-saved");
  var viewHistory = document.getElementById("view-history");
  var viewPrivate = document.getElementById("view-private");
  var viewLock = document.getElementById("view-lock");
  var viewCategory = document.getElementById("view-category");
  var viewApkStore = document.getElementById("view-apk-store");
  var viewVisit = document.getElementById("view-visit");
  var currentApkItem = null;
  var currentVisitItem = null;

  var itemsPerPage = 4;
  var currentPage = initialPage;
  var currentSort = "recent";
  var searchQuery = initialSearch;

  if (searchQuery) searchInput.value = searchQuery;

  function updateBadges() {
    var sb = document.getElementById("saved-badge");
    var hb = document.getElementById("history-badge");
    var ms = document.getElementById("menu-saved-count");
    var mh = document.getElementById("menu-history-count");
    if(sb) sb.textContent = savedTools.length;
    if(hb) hb.textContent = historyList.length;
    if(ms) ms.textContent = savedTools.length;
    if(mh) mh.textContent = historyList.length;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      var entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
      return entities[character];
    });
  }

  function highlightText(text, query) {
    if (!query) return escapeHTML(text);
    var escapedText = escapeHTML(text);
    var escapedQuery = escapeHTML(query);
    var regex = new RegExp("(" + escapedQuery.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&") + ")", "gi");
    return escapedText.replace(regex, '<span class="bst-highlight">$1</span>');
  }

  function getWebsiteScreenshot(url) {
    return "";
  }

  function getFilteredItems() {
    var query = searchQuery.toLowerCase();

    /* ACTIVITY: show tools user clicked / searched (from historyList) */
    if (currentSort === "activity") {
      var activityItems = [];
      historyList.forEach(function(h) {
        var found = originalItems.find(function(it) { return it.url === h.url; });
        if (found) {
          var copy = Object.assign({}, found);
          copy._activityTime = h.time;
          copy._activityViews = h.viewsCount || 1;
          activityItems.push(copy);
        } else if (h.title && h.url) {
          activityItems.push({
            title: h.title,
            url: h.url,
            views: h.viewsCount || 1,
            active: 0,
            online: 0,
            imgUrl: "",
            apkUrl: "#",
            _activityTime: h.time,
            _activityViews: h.viewsCount || 1
          });
        }
      });
      if (query) {
        activityItems = activityItems.filter(function(item) {
          return (item.title || "").toLowerCase().indexOf(query) !== -1 ||
                 (item.url || "").toLowerCase().indexOf(query) !== -1;
        });
      }
      return activityItems;
    }

    var sourceList = (currentSection === "apps") ? appItems : originalItems;
    var filtered = sourceList.filter(function (item) {
      if (!query) return true;
      return (item.title || "").toLowerCase().indexOf(query) !== -1 || (item.url || "").toLowerCase().indexOf(query) !== -1;
    });

    if (currentSort === "top") {
      filtered.sort(function(a, b) { return (Number(b.views) || 0) - (Number(a.views) || 0); });
    } else if (currentSort === "ranking") {
      /* Ranking = best quality tools (active users + views weighted) */
      filtered.sort(function(a, b) {
        var scoreA = (Number(a.active) || 0) * 3 + (Number(a.views) || 0) * 0.01 + (Number(a.online) || 0) * 0.5;
        var scoreB = (Number(b.active) || 0) * 3 + (Number(b.views) || 0) * 0.01 + (Number(b.online) || 0) * 0.5;
        return scoreB - scoreA;
      });
    }
    /* recent = original order (newest tools first as defined in array) */
    return filtered;
  }

  function handleToolClick(item) {
    var now = new Date();
    var dateStr = now.toLocaleDateString() + " " + now.toLocaleTimeString();
    
    var existingIndex = historyList.findIndex(function(h) { return h.url === item.url; });
    var currentViews = 1;
    if (existingIndex !== -1) {
      currentViews = (historyList[existingIndex].viewsCount || 1) + 1;
      historyList.splice(existingIndex, 1);
    } else {
      currentViews = 1;
    }

    historyList.unshift({
      title: item.title,
      url: item.url,
      time: dateStr,
      viewsCount: currentViews
    });

    if (historyList.length > 200) historyList.pop();

    localStorage.setItem("bst_history_list", JSON.stringify(historyList));
    updateBadges();
  }

  function logPrivateActivity(action, item, details) {
    var entry = {
      id: Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      date: new Date().toISOString(),
      action: action,
      title: (item && item.title) ? item.title : "Untitled card",
      url: (item && item.url) ? item.url : "",
      details: details || ""
    };
    privateActivity.unshift(entry);
    privateActivity = privateActivity.slice(0, 500);
    localStorage.setItem("bst_private_activity", JSON.stringify(privateActivity));
  }

  function renderPrivateActivity() {
    var panel = document.getElementById("private-activity-panel");
    if (!panel) return;
    panel.innerHTML = '<h4 style="color:var(--orange-light);margin:0 0 10px;">Private Card Activity</h4>' +
      '<div class="private-activity-list" style="display:flex;flex-direction:column;gap:6px;"></div>' +
      '<button type="button" id="private-activity-clear" class="bst-sub-btn danger" style="margin-top:10px;">Clear Activity</button>';
    var list = panel.querySelector(".private-activity-list");
    if (!privateActivity.length) {
      list.innerHTML = '<div class="bst-empty">No activity recorded yet.</div>';
    } else {
      privateActivity.forEach(function(entry) {
        var row = document.createElement("div");
        row.style.cssText = "padding:8px 10px;border:1px solid var(--border-color,rgba(255,255,255,.14));border-radius:9px;font-size:12px;line-height:1.45;overflow-wrap:anywhere;";
        var dateText = entry.date ? new Date(entry.date).toLocaleString() : "Date unavailable";
        row.innerHTML = '<div style="font-weight:700;color:var(--orange-light);"></div><div style="opacity:.9;"></div><div style="opacity:.65;font-size:11px;"></div>';
        row.children[0].textContent = entry.action || "Activity";
        row.children[1].textContent = (entry.title || "Untitled card") + (entry.details ? " \u2014 " + entry.details : "");
        row.children[2].textContent = dateText + (entry.url ? " \u00b7 " + entry.url : "");
        list.appendChild(row);
      });
    }
    document.getElementById("private-activity-clear").addEventListener("click", function() {
      if (confirm("Clear all private card activity?")) {
        privateActivity = [];
        localStorage.removeItem("bst_private_activity");
        renderPrivateActivity();
      }
    });
  }

  function createCard(item, contextType, indexInList) {
    var card = document.createElement("article");
    card.className = "bst-item-container";
    card.dataset.toolUrl = item.url || "";

    var isMarkActive = (contextType === 'saved' && isSavedMarkDelMode) || 
                       (contextType === 'private' && isPrivMarkDelMode) ||
                       (contextType === 'lock' && isLockMarkRestMode) ||
                       (contextType === 'activity' && isActivityMarkMode);

    if (isMarkActive) {
      var chk = document.createElement("input");
      chk.type = "checkbox";
      chk.className = "card-select-chk";
      chk.style.position = "absolute";
      chk.style.top = "10px";
      chk.style.left = "10px";
      chk.style.zIndex = "10";
      chk.style.width = "20px";
      chk.style.height = "20px";
      card.appendChild(chk);
      card._selectChk = chk;
    }

    var imageWrapper = document.createElement("div");
    imageWrapper.className = "bst-panel-image-wrapper";

    var isAppsSection = (currentSection === "apps" && contextType === "home");
    var hasImg = !!(item.imgUrl && String(item.imgUrl).trim());
    var loading = document.createElement("div");
    loading.className = isAppsSection && !hasImg ? "bst-coming-soon-box" : "bst-image-loading";
    loading.textContent = isAppsSection && !hasImg ? "Coming Soon" : "Israr Lab";

    var img = document.createElement("img");
    img.alt = (item.title || "Coming Soon") + " preview";
    img.loading = "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    if (isAppsSection && !hasImg) {
      img.style.display = "none";
    } else {
      img.src = item.imgUrl || getWebsiteScreenshot(item.url);
    }

    img.onload = function () { loading.style.display = "none"; };
    img.onerror = function () {
      img.style.display = "none";
      if (contextType === "private" && !item.imgUrl && item.url) {
        loading.textContent = "Loading website preview\u2026";
        loading.style.display = "flex";
        var siteFrame = document.createElement("iframe");
        siteFrame.title = (item.title || "Website") + " live website preview";
        siteFrame.src = item.url;
        siteFrame.loading = "lazy";
        siteFrame.setAttribute("sandbox", "allow-forms allow-scripts allow-same-origin");
        siteFrame.setAttribute("referrerpolicy", "no-referrer");
        siteFrame.style.cssText = "position:absolute;inset:0;width:300%;height:300%;border:0;transform:scale(.333333);transform-origin:top left;pointer-events:none;background:#fff;";
        imageWrapper.appendChild(siteFrame);
        var frameTimer = setTimeout(function(){
          if (loading.parentNode) {
            var safeHost = item.url;
            try { safeHost = new URL(item.url).hostname; } catch (hostError) {}
            loading.textContent = "Website preview unavailable \u00b7 " + safeHost;
            loading.style.display = "flex";
          }
        }, 7000);
        siteFrame.addEventListener("load", function(){
          clearTimeout(frameTimer);
          loading.style.display = "none";
        });
      } else {
        loading.textContent = "Image preview unavailable";
        loading.style.display = "flex";
      }
    };

    imageWrapper.appendChild(loading);
    imageWrapper.appendChild(img);

    var content = document.createElement("div");
    content.className = "bst-item-content";

    if (!isAppsSection || (item.title && String(item.title).trim())) {
      var title = document.createElement("h3");
      title.className = "bst-item-title";
      title.innerHTML = highlightText(item.title || "Tool", searchQuery);
      content.appendChild(title);
    }



    var statsDiv = document.createElement("div");
    statsDiv.className = "bst-card-stats";

    if (isAppsSection) {
      if (typeof item.newUsers !== "number") item.newUsers = 0;
      if (typeof item.active !== "number") item.active = 0;
      if (typeof item.todayViews !== "number") item.todayViews = 0;
    } else {
      // Stable per-card demo figures, shared by main/saved/locked/private cards.
      var cardSeed = String(item.url || item.title || "card").split("").reduce(function(sum, ch){ return (sum * 31 + ch.charCodeAt(0)) >>> 0; }, 7);
      if (typeof item.newUsers !== "number") item.newUsers = 15000 + (cardSeed % 24000);
      if (typeof item.active !== "number") item.active = 2500 + (cardSeed % 8500);
      if (typeof item.todayViews !== "number") item.todayViews = 15000 + (cardSeed % 65000);
    }
    var newUserRow = document.createElement("div");
    newUserRow.className = "bst-stat-row";
    newUserRow.innerHTML = '<span class="bst-stat-label"><span class="bst-new-user-dot"></span>New User:</span><span class="bst-stat-val new-user-val">' + Number(item.newUsers).toLocaleString() + '</span>';
    statsDiv.appendChild(newUserRow);

    var activeCount = Number(item.active) || 3500;
    var activeRow = document.createElement("div");
    activeRow.className = "bst-stat-row";
    activeRow.innerHTML = '<span class="bst-stat-label"><span class="bst-blinking-dot"></span>Active User:</span><span class="bst-stat-val active-val">' + activeCount.toLocaleString() + '</span>';
    statsDiv.appendChild(activeRow);

    var todayRow = document.createElement("div");
    todayRow.className = "bst-stat-row";
    todayRow.innerHTML = '<span class="bst-stat-label"><span class="bst-today-dot"></span>Today Views:</span><span class="bst-stat-val today-val">' + Number(item.todayViews).toLocaleString() + '</span>';
    statsDiv.appendChild(todayRow);

    var actionRow = document.createElement("div");
    actionRow.className = "bst-card-action-row";

    var link = document.createElement("a");
    link.className = "bst-image-title-overlay";
    link.href = "javascript:void(0)";
    link.setAttribute("role", "button");
    link.textContent = "Visit " + String.fromCharCode(8599);
    
    function openVisitForItem(e) {
      if (e) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        if (typeof e.stopPropagation === "function") e.stopPropagation();
      }
      if (link._bstVisitOpening) return;
      link._bstVisitOpening = true;
      setTimeout(function() { link._bstVisitOpening = false; }, 350);
      try { handleToolClick(item); } catch (_) {}
      if (contextType === "private") {
        item.views = (Number(item.views) || 0) + 1;
        item.lastViewedAt = new Date().toISOString();
        try { localStorage.setItem("bst_private_cards", JSON.stringify(privateCards)); } catch (_) {}
        var viewCountEl = card.querySelector(".private-views-count");
        if (viewCountEl) viewCountEl.textContent = "Website Views: " + item.views;
        try { logPrivateActivity("Website opened", item, "Views: " + item.views); } catch (_) {}
      }
      currentVisitItem = item;
      switchView("visit");
      try {
        var hdr = document.querySelector(".bst-panel-header");
        if (hdr) hdr.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (err) {}
    }

    link.addEventListener("click", openVisitForItem);

    var apkLink = document.createElement("a");
    apkLink.className = "bst-apk-btn";
    apkLink.href = "javascript:void(0)";
    apkLink.setAttribute("role", "button");
    apkLink.innerHTML = '<span class="bst-apk-fill"></span><span class="bst-apk-label">APK</span>';
    function openApkForItem(e) {
      if (e) {
        if (typeof e.preventDefault === "function") e.preventDefault();
        if (typeof e.stopPropagation === "function") e.stopPropagation();
      }
      if (apkLink.classList.contains("downloading")) return;
      var apkTarget = (item.apkUrl && String(item.apkUrl).trim() && String(item.apkUrl).trim() !== "#")
        ? String(item.apkUrl).trim()
        : "";
      if (!apkTarget) {
        alert("Is tool ka APK link abhi available nahi hai.");
        return;
      }
      try { handleToolClick(item); } catch (_) {}

      var fillEl = apkLink.querySelector(".bst-apk-fill");
      var labelEl = apkLink.querySelector(".bst-apk-label");
      if (!fillEl) {
        fillEl = document.createElement("span");
        fillEl.className = "bst-apk-fill";
        apkLink.insertBefore(fillEl, apkLink.firstChild);
      }
      if (!labelEl) {
        labelEl = document.createElement("span");
        labelEl.className = "bst-apk-label";
        labelEl.textContent = apkLink.textContent || "APK";
        apkLink.textContent = "";
        apkLink.appendChild(fillEl);
        apkLink.appendChild(labelEl);
      }

      apkLink.classList.add("downloading");
      var durationMs = 5000;
      var startTs = Date.now();
      fillEl.style.width = "1%";
      labelEl.textContent = "1%";

      var timer = setInterval(function() {
        var elapsed = Date.now() - startTs;
        var pct = Math.min(100, Math.max(1, Math.round((elapsed / durationMs) * 100)));
        fillEl.style.width = pct + "%";
        labelEl.textContent = pct + "%";
        if (elapsed >= durationMs) {
          clearInterval(timer);
          fillEl.style.width = "100%";
          labelEl.textContent = "100%";
          setTimeout(function() {
            apkLink.classList.remove("downloading");
            fillEl.style.width = "0%";
            labelEl.textContent = "APK";
            try {
              var topWin = window.top || window;
              topWin.location.href = apkTarget;
            } catch (errTop) {
              window.location.href = apkTarget;
            }
          }, 150);
        }
      }, 80);
    }
    apkLink.addEventListener("click", openApkForItem);

    actionRow.appendChild(link);
    actionRow.appendChild(apkLink);

    content.appendChild(statsDiv);
    if (contextType === "private") {
      var viewsDiv = document.createElement("div");
      viewsDiv.className = "bst-card-stats private-views-count";
      viewsDiv.style.cssText = "font-size:12px;padding:7px 10px;margin-top:8px;";
      viewsDiv.textContent = "Website Views: " + (Number(item.views) || 0);
      content.appendChild(viewsDiv);
    }
    content.appendChild(actionRow);

    card.appendChild(imageWrapper);
    card.appendChild(content);

    return card;
  }

  document.addEventListener('click', function(e) {
    var clickedSettings = e.target && e.target.closest ? e.target.closest('.bst-card-settings-btn') : null;
    var clickedPopup = e.target && e.target.closest ? e.target.closest('.bst-settings-popup') : null;
    if (clickedSettings || clickedPopup) return;
    document.querySelectorAll('.bst-settings-popup').forEach(function(p) {
      p.classList.remove('open');
      p.style.display = 'none';
      p.style.visibility = 'hidden';
    });
  }, true);

  /* CATEGORY VIEW & MANAGEMENT */
  function renderCategoryView() {
    var swipeContainer = document.getElementById("category-swipe-container");
    swipeContainer.innerHTML = "";
    document.getElementById("category-details-section").style.display = "none";

    if(categories.length === 0) {
      swipeContainer.innerHTML = '<div class="bst-empty">No categories created yet. Click "New Category" to add one!</div>';
      return;
    }

    categories.forEach(function(cat, cIdx) {
      var pill = document.createElement("div");
      pill.className = "bst-cat-pill-card";

      var chkBoxHtml = isCatMarkDelMode ? '<input type="checkbox" class="cat-del-chk" style="width:18px;height:18px;margin-bottom:5px;" />' : '';

      pill.innerHTML =
        (isCatMarkDelMode ? chkBoxHtml : '') +
        '<button class="bst-sub-btn view-cat-btn" type="button"></button>';
      pill.querySelector('.view-cat-btn').textContent = cat.name + ' (' + ((cat.items && cat.items.length) ? cat.items.length : 0) + ')';

      pill._catIndex = cIdx;
      pill.querySelector('.view-cat-btn').addEventListener('click', function() {
        openCategoryDetails(cat);
      });

      swipeContainer.appendChild(pill);
    });
  }

  function openCategoryDetails(cat) {
    document.getElementById("selected-category-title").textContent = "Category: " + cat.name;
    var detailsSec = document.getElementById("category-details-section");
    detailsSec.style.display = "block";
    var gridEl = document.getElementById("category-items-grid");
    gridEl.innerHTML = "";

    if(!cat.items || cat.items.length === 0) {
      gridEl.innerHTML = '<div class="bst-empty" style="grid-column:1/-1;">No cards inside this category. Use card settings to add items here.</div>';
      return;
    }

    cat.items.forEach(function(item, idx) {
      gridEl.appendChild(createCard(item, 'category', idx));
    });
  }

  function showCategoryNameDialog() {
    var backdrop = document.createElement("div");
    backdrop.className = "bst-modal-backdrop";
    backdrop.innerHTML =
      '<div class="bst-modal-card" role="dialog" aria-modal="true" aria-labelledby="bst-cat-dialog-title">' +
        '<h3 class="bst-modal-title" id="bst-cat-dialog-title">New Category</h3>' +
        '<p class="bst-modal-help">Enter a name for your category</p>' +
        '<input class="bst-modal-input" type="text" maxlength="40" placeholder="Category name" autocomplete="off">' +
        '<div class="bst-modal-actions"><button type="button" class="bst-modal-btn bst-modal-cancel">Cancel</button>' +
        '<button type="button" class="bst-modal-btn bst-modal-confirm">Create</button></div>' +
      '</div>';
    document.body.appendChild(backdrop);
    var input = backdrop.querySelector(".bst-modal-input");
    function closeDialog() { backdrop.remove(); }
    function createCategory() {
      var name = input.value.trim();
      if (!name) { input.focus(); return; }
      if (categories.some(function(c){ return String(c.name).toLowerCase() === name.toLowerCase(); })) {
        input.value = "";
        input.placeholder = "Name already exists";
        input.focus();
        return;
      }
      categories.push({ name: name, items: [] });
      localStorage.setItem("bst_categories", JSON.stringify(categories));
      closeDialog();
      renderCategoryView();
    }
    backdrop.querySelector(".bst-modal-cancel").addEventListener("click", closeDialog);
    backdrop.querySelector(".bst-modal-confirm").addEventListener("click", createCategory);
    backdrop.addEventListener("click", function(e){ if (e.target === backdrop) closeDialog(); });
    input.addEventListener("keydown", function(e){
      if (e.key === "Enter") createCategory();
      if (e.key === "Escape") closeDialog();
    });
    input.focus();
  }
  document.getElementById("cat-new-btn").addEventListener("click", showCategoryNameDialog);

  document.getElementById("cat-all-del").addEventListener("click", function() {
    if(confirm("Delete all categories?")) {
      categories = [];
      localStorage.removeItem("bst_categories");
      renderCategoryView();
    }
  });

  document.getElementById("cat-mark-del").addEventListener("click", function() {
    isCatMarkDelMode = !isCatMarkDelMode;
    var btn = document.getElementById("cat-mark-del");
    btn.style.background = isCatMarkDelMode ? "#319795" : "#e53e3e";
    btn.textContent = isCatMarkDelMode ? "Confirm Delete" : "Mark Delete";

    if(!isCatMarkDelMode) {
      var swipeContainer = document.getElementById("category-swipe-container");
      var pills = swipeContainer.querySelectorAll(".bst-cat-pill-card");
      var newCats = [];
      pills.forEach(function(pill, idx) {
        var chk = pill.querySelector('.cat-del-chk');
        if(chk && chk.checked) {
          // deleted
        } else {
          newCats.push(categories[pill._catIndex]);
        }
      });
      categories = newCats;
      localStorage.setItem("bst_categories", JSON.stringify(categories));
    }
    renderCategoryView();
  });

  /* PRIVATE CARDS VIEW */
  function renderPrivateView() {
    showPrivatePanel("main");
    loadPrivateCardsGrid();
    purgeExpiredPrivateRecovery();
  }

  function purgeExpiredPrivateRecovery() {
    var cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    privateRecovery = privateRecovery.filter(function(item){ return (item.deletedAt || Date.now()) > cutoff; });
    localStorage.setItem("bst_private_recovery", JSON.stringify(privateRecovery));
  }

  function showPrivatePanel(which) {
    document.getElementById("private-create-form").style.display = "none";
    document.getElementById("private-main-panel").style.display = which === "main" ? "" : "none";
    document.getElementById("private-recovery-panel").style.display = which === "recovery" ? "" : "none";
    document.getElementById("private-activity-panel").style.display = which === "activity" ? "" : "none";
    document.querySelectorAll("#view-private .bst-subpage-actions").forEach(function(el){
      if (el.classList.contains("private-actions-grid")) el.style.display = which === "main" ? "grid" : (el.closest("#private-recovery-panel") ? "grid" : "none");
    });
  }

  function loadPrivateRecoveryGrid() {
    purgeExpiredPrivateRecovery();
    var grid = document.getElementById("recovery-grid");
    grid.innerHTML = "";
    if (!privateRecovery.length) {
      grid.innerHTML = '<div class="bst-empty" style="grid-column:1/-1;">Recovery is empty.</div>';
      return;
    }
    privateRecovery.forEach(function(item, idx) {
      var card = createCard(item, "recovery", idx);
      grid.appendChild(card);
    });
  }

  function loadPrivateCardsGrid() {
    var pGrid = document.getElementById("private-grid");
    if(!pGrid) return;
    pGrid.innerHTML = "";

    if(privateCards.length === 0) {
      pGrid.innerHTML = '<div class="bst-empty" style="grid-column:1/-1;">No private cards added yet.</div>';
      return;
    }

    privateCards.forEach(function(item, idx) {
      pGrid.appendChild(createCard(item, 'private', idx));
    });
  }

  /* PATTERN LOCK VAULT */
  function renderLockView() {
    var container = document.getElementById("lock-vault-box");
    container.innerHTML = "";

    if (vaultPattern.length === 0) {
      renderPatternSetup(container);
      return;
    }

    renderPatternUnlock(container);
  }

  function enablePatternSwipe(grid, getPattern, onComplete) {
    var active = false, pointerId = null;
    var svgNS = "http://www.w3.org/2000/svg";
    grid.style.position = 'relative';
    grid.style.touchAction = 'none';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'pattern-lines');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.style.left = '0'; svg.style.top = '0';
    svg.style.width = '100%'; svg.style.height = '100%';
    svg.style.overflow = 'visible'; svg.style.pointerEvents = 'none';
    var line = document.createElementNS(svgNS, 'polyline');
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', 'var(--orange-light)');
    line.setAttribute('stroke-width', '5');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('stroke-linejoin', 'round');
    line.setAttribute('vector-effect', 'non-scaling-stroke');
    line.setAttribute('opacity', '.98');
    svg.appendChild(line);
    grid.appendChild(svg);

    function redrawLines() {
      var gr = grid.getBoundingClientRect();
      var dots = getPattern().map(function(id) {
        return grid.querySelector('.pattern-dot[data-id="' + id + '"]');
      }).filter(Boolean);
      var points = dots.map(function(dot) {
        var r = dot.getBoundingClientRect();
        return (r.left + r.width / 2 - gr.left) + ',' + (r.top + r.height / 2 - gr.top);
      });
      line.setAttribute('points', points.join(' '));
      svg.setAttribute('viewBox', '0 0 ' + Math.max(1, gr.width) + ' ' + Math.max(1, gr.height));
      svg.setAttribute('preserveAspectRatio', 'none');
    }
    function addDotFromPoint(x, y) {
      var dots = Array.prototype.slice.call(grid.querySelectorAll('.pattern-dot'));
      var dot = null, best = Infinity;
      dots.forEach(function(candidate) {
        var r = candidate.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = x - cx, dy = y - cy;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var hitRadius = Math.max(r.width, r.height) * 0.62;
        if (dist <= hitRadius && dist < best) { best = dist; dot = candidate; }
      });
      if (!dot) return;
      var id = Number(dot.dataset.id), pattern = getPattern();
      if (!pattern.includes(id)) {
        pattern.push(id);
        dot.classList.add('selected');
        redrawLines();
      }
    }
    function onMove(e) {
      if (!active || (pointerId !== null && e.pointerId !== pointerId)) return;
      e.preventDefault();
      addDotFromPoint(e.clientX, e.clientY);
    }
    function onEnd(e) {
      if (!active || (e && pointerId !== null && e.pointerId !== pointerId)) return;
      active = false; pointerId = null;
      document.removeEventListener('pointermove', onMove, true);
      document.removeEventListener('pointerup', onEnd, true);
      document.removeEventListener('pointercancel', onEnd, true);
      redrawLines();
      onComplete();
    }
    grid.addEventListener('pointerdown', function(e) {
      var dot = e.target.closest ? e.target.closest('.pattern-dot') : null;
      if (!dot || !grid.contains(dot) || active) return;
      e.preventDefault();
      active = true; pointerId = e.pointerId;
      if (grid.setPointerCapture && e.pointerId !== undefined) {
        try { grid.setPointerCapture(e.pointerId); } catch (_) {}
      }
      addDotFromPoint(e.clientX, e.clientY);
      document.addEventListener('pointermove', onMove, { capture: true, passive: false });
      document.addEventListener('pointerup', onEnd, true);
      document.addEventListener('pointercancel', onEnd, true);
    });
    window.addEventListener('resize', redrawLines);
    requestAnimationFrame(redrawLines);
  }

  function renderPatternSetup(container, confirmMode) {
    container.innerHTML = "";
    var setupDiv = document.createElement("div");
    setupDiv.className = "bst-vault-lock-screen";
    setupDiv.innerHTML = 
      '<h3>' + (confirmMode ? 'Confirm New Pattern' : 'Secure Vault Setup') + '</h3>' +
      '<p style="font-size:13px; color:var(--muted);">' + (confirmMode ? 'Draw the same new pattern one more time.' : (patternResetInProgress ? 'Verification successful. Please draw your new pattern.' : 'Please set your pattern. Swipe from one circle to another.')) + '</p>' +
      '<div class="pattern-grid" id="setup-pattern"></div>' +
      '<div class="bst-vault-lock-btns">' +
        '<button class="bst-sub-btn danger" id="reset-dots">Clear</button>' +
        '<button class="bst-sub-btn" id="save-pattern-btn">' + (confirmMode ? 'Confirm Pattern' : 'Save Pattern') + '</button>' +
        (!confirmMode ? '<button class="bst-sub-btn" id="forgot-pattern-first">Forgot Pattern?</button>' : '') +
      '</div>';
    
    container.appendChild(setupDiv);

    var currentPattern = [];
    var pGrid = setupDiv.querySelector('#setup-pattern');
    for(var i=1; i<=9; i++) {
      var dot = document.createElement("div");
      dot.className = "pattern-dot";
      dot.dataset.id = i;
      dot.innerHTML = '<div style="width:14px;height:14px;border-radius:50%;background:var(--orange-light);"></div>';
      pGrid.appendChild(dot);
    }

    enablePatternSwipe(pGrid, function(){ return currentPattern; }, function(){});
    var firstForgotBtn = setupDiv.querySelector('#forgot-pattern-first');
    if (firstForgotBtn) firstForgotBtn.addEventListener('click', function(){
      openCaptchaModal(function(){
        patternResetInProgress = true;
        vaultPattern = [];
        localStorage.removeItem('bst_vault_pattern');
        renderPatternSetup(document.getElementById('lock-vault-box'), false);
      });
    });
    setupDiv.querySelector('#reset-dots').addEventListener('click', function() {
      currentPattern = [];
      pGrid.querySelectorAll('.pattern-dot').forEach(function(d){ d.classList.remove('selected'); });
      var poly = pGrid.querySelector('.pattern-lines polyline'); if (poly) poly.setAttribute('points', '');
    });

    setupDiv.querySelector('#save-pattern-btn').addEventListener('click', function() {
      if(currentPattern.length < 3) { alert("Connect at least 3 dots!"); return; }
      if (confirmMode) {
        var firstPattern = JSON.parse(localStorage.getItem("bst_pending_vault_pattern") || "[]");
        if (firstPattern.length !== currentPattern.length || !firstPattern.every(function(id, idx){ return id === currentPattern[idx]; })) {
          alert("Pattern did not match. Please draw the same pattern again.");
          currentPattern = [];
          pGrid.querySelectorAll('.pattern-dot').forEach(function(d){ d.classList.remove('selected'); });
          var poly = pGrid.querySelector('.pattern-lines polyline'); if(poly) poly.setAttribute('points','');
          return;
        }
        vaultPattern = currentPattern.slice();
        localStorage.setItem("bst_vault_pattern", JSON.stringify(vaultPattern));
        localStorage.removeItem("bst_pending_vault_pattern");
        patternResetInProgress = false;
        renderUnlockedLockVault();
      } else if (patternResetInProgress) {
        localStorage.setItem("bst_pending_vault_pattern", JSON.stringify(currentPattern));
        renderPatternSetup(container, true);
      } else {
        vaultPattern = currentPattern.slice();
        localStorage.setItem("bst_vault_pattern", JSON.stringify(vaultPattern));
        renderUnlockedLockVault();
      }
    });
  }

  function renderPatternUnlock(container) {
    var lockDiv = document.createElement("div");
    lockDiv.className = "bst-vault-lock-screen";
    lockDiv.innerHTML = 
      '<h3>Pattern Lock</h3>' +
      '<p style="font-size:13px; color:var(--muted);">Please sahi pattern swipe karein</p>' +
      '<div class="pattern-grid" id="unlock-pattern"></div>' +
      '<div class="bst-vault-lock-btns">' +
        '<button class="bst-slim-btn" id="forgot-pattern" style="background:#718096;">Forgot?</button>' +
        '<button class="bst-slim-btn danger" id="cancel-lock" style="background:#e53e3e;">Cancel</button>' +
      '</div>';

    container.appendChild(lockDiv);

    var enteredPattern = [];
    var pGrid = lockDiv.querySelector('#unlock-pattern');
    for(var i=1; i<=9; i++) {
      var dot = document.createElement("div");
      dot.className = "pattern-dot";
      dot.dataset.id = i;
      dot.innerHTML = '<div style="width:14px;height:14px;border-radius:50%;background:var(--orange-light);"></div>';
      pGrid.appendChild(dot);
    }

    enablePatternSwipe(pGrid, function(){ return enteredPattern; }, function() {
      if (Date.now() < patternLockUntil) { enteredPattern=[]; return; }
      if (!enteredPattern.length) return;
      if (enteredPattern.length < vaultPattern.length) return;
      var match = enteredPattern.length === vaultPattern.length && enteredPattern.every(function(val, idx){ return val === vaultPattern[idx]; });
      if (match) {
        patternFailedAttempts=0; localStorage.setItem('bst_pattern_failures','0'); localStorage.removeItem('bst_pattern_lock_until'); patternLockUntil=0;
        renderUnlockedLockVault();
      } else {
        patternFailedAttempts++;
        localStorage.setItem('bst_pattern_failures',String(patternFailedAttempts));
        if (patternFailedAttempts >= 3) {
          patternFailedAttempts=0; patternLockUntil=Date.now()+30000;
          localStorage.setItem('bst_pattern_failures','0'); localStorage.setItem('bst_pattern_lock_until',String(patternLockUntil));
          var lockedMsg=lockDiv.querySelector('.pattern-error');
          if(!lockedMsg){lockedMsg=document.createElement('div');lockedMsg.className='pattern-error';pGrid.insertAdjacentElement('afterend',lockedMsg);}
          lockedMsg.style.cssText='color:#ff5a6a;text-align:center;font-size:13px;margin-top:8px;';
          pGrid.style.pointerEvents='none';
          var left=30; lockedMsg.textContent='Too many wrong patterns. Wait '+left+' seconds.';
          var countdown=setInterval(function(){left--;if(left<=0){clearInterval(countdown);patternLockUntil=0;localStorage.removeItem('bst_pattern_lock_until');pGrid.style.pointerEvents='';lockedMsg.textContent='You can try again now.';}else lockedMsg.textContent='Too many wrong patterns. Wait '+left+' seconds.';},1000);
        }
        if (navigator.vibrate) navigator.vibrate(200);
        lockDiv.classList.add('vibrate');
        setTimeout(function(){ lockDiv.classList.remove('vibrate'); }, 300);
        var error = lockDiv.querySelector('.pattern-error');
        if (!error) {
          error = document.createElement('div');
          error.className = 'pattern-error';
          error.style.cssText = 'color:#ff5a6a;text-align:center;font-size:13px;margin-top:8px;';
          error.textContent = 'Wrong Pattern! Try again.';
          pGrid.insertAdjacentElement('afterend', error);
        } else error.style.display = 'block';
        enteredPattern = [];
        pGrid.querySelectorAll('.pattern-dot').forEach(function(d){ d.classList.remove('selected'); });
      }
    });

    if (Date.now() < patternLockUntil) {
      var remain=Math.ceil((patternLockUntil-Date.now())/1000);
      var lockMsg=document.createElement('div');lockMsg.className='pattern-error';lockMsg.style.cssText='color:#ff5a6a;text-align:center;font-size:13px;margin-top:8px;';lockDiv.querySelector('#unlock-pattern').insertAdjacentElement('afterend',lockMsg);
      pGrid.style.pointerEvents='none';lockMsg.textContent='Too many wrong patterns. Wait '+remain+' seconds.';
      var lockTimer=setInterval(function(){remain--;if(remain<=0){clearInterval(lockTimer);patternLockUntil=0;localStorage.removeItem('bst_pattern_lock_until');pGrid.style.pointerEvents='';lockMsg.textContent='You can try again now.';}else lockMsg.textContent='Too many wrong patterns. Wait '+remain+' seconds.';},1000);
    }

    lockDiv.querySelector('#cancel-lock').addEventListener('click', function() {
      switchView("home");
    });

    lockDiv.querySelector('#forgot-pattern').addEventListener('click', function() {
      openCaptchaModal(function() {
        vaultPattern = [];
        patternResetInProgress = true;
        localStorage.removeItem("bst_vault_pattern");
        renderPatternSetup(document.getElementById("lock-vault-box"), false);
      });
    });
  }

  function openCaptchaModal(onSuccess) {
    var captchaText = '', mathAnswer = 0;
    var modalBg = document.createElement('div');
    Object.assign(modalBg.style, { position:'fixed', inset:'0', background:'rgba(0,0,0,.85)', zIndex:'2500', display:'flex', alignItems:'center', justifyContent:'center', padding:'16px' });
    var modalBox = document.createElement('div');
    Object.assign(modalBox.style, { background:'var(--card-bg)', padding:'22px', borderRadius:'14px', border:'1px solid var(--border)', width:'min(360px, calc(100vw - 32px))', boxSizing:'border-box', maxHeight:'85vh', overflowY:'auto', display:'flex', flexDirection:'column', gap:'12px', color:'var(--text)', textAlign:'center' });
    modalBox.innerHTML =
      '<h4 style="margin:0;">Security Verification</h4>' +
      '<p style="font-size:12px;color:var(--muted);margin:0;">Dono jawab sahi bharein. Galat jawab par dono challenge badal jayenge.</p>' +
      '<div id="cap-challenge" style="font-size:20px;letter-spacing:2px;font-weight:900;color:var(--orange-light);background:rgba(0,0,0,.3);padding:12px;border-radius:8px;user-select:none;"></div>' +
      '<div style="position:relative;"><input type="text" id="cap-text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Captcha yahan bharein" style="width:100%;padding:11px 38px 11px 10px;border-radius:7px;border:1px solid var(--border);background:var(--bg);color:var(--text);text-align:center;outline:none;box-sizing:border-box;"/><span id="tick-1" style="position:absolute;right:12px;top:9px;color:#00e676;display:none;font-weight:bold;font-size:20px;">\u2713</span></div>' +
      '<div id="math-challenge" style="font-size:18px;font-weight:800;color:var(--orange-light);background:rgba(0,0,0,.3);padding:10px;border-radius:8px;"></div>' +
      '<div style="position:relative;"><input type="number" id="cap-math" inputmode="numeric" placeholder="Math answer" style="width:100%;padding:11px 38px 11px 10px;border-radius:7px;border:1px solid var(--border);background:var(--bg);color:var(--text);text-align:center;outline:none;box-sizing:border-box;"/><span id="tick-2" style="position:absolute;right:12px;top:9px;color:#00e676;display:none;font-weight:bold;font-size:20px;">\u2713</span></div>' +
      '<div id="cap-error" style="display:none;color:#ff5364;font-size:12px;font-weight:700;">Wrong answer. New CAPTCHA generated.</div>' +
      '<div id="success-msg" style="display:none;color:#00e676;font-size:12px;font-weight:700;">\u2713 Verification Successful!</div>' +
      '<button class="bst-sub-btn" id="verify-captcha">Verify</button>' +
      '<button class="bst-sub-btn danger" id="cancel-captcha" style="background:#4a5568;">Cancel</button>';
    modalBg.appendChild(modalBox); document.body.appendChild(modalBg);
    var textInput=modalBox.querySelector('#cap-text'), mathInput=modalBox.querySelector('#cap-math');
    var tick1=modalBox.querySelector('#tick-1'), tick2=modalBox.querySelector('#tick-2');
    var errorMsg=modalBox.querySelector('#cap-error'), successMsg=modalBox.querySelector('#success-msg');
    function makeChallenge() {
      var chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
      captchaText='';
      for(var i=0;i<9;i++) captchaText += chars[Math.floor(Math.random()*chars.length)];
      var a=Math.floor(Math.random()*12)+3, b=Math.floor(Math.random()*9)+1;
      var ops=['+','\u2212','\u00d7'], op=ops[Math.floor(Math.random()*ops.length)];
      if(op==='\u2212' && b>a){var temp=a;a=b;b=temp;}
      mathAnswer=op==='+'?a+b:(op==='\u2212'?a-b:a*b);
      modalBox.querySelector('#cap-challenge').textContent=captchaText;
      modalBox.querySelector('#math-challenge').textContent='Solve: '+a+' '+op+' '+b+' = ?';
      textInput.value=''; mathInput.value=''; tick1.style.display='none'; tick2.style.display='none';
      errorMsg.style.display='none'; successMsg.style.display='none';
    }
    textInput.addEventListener('input',function(){tick1.style.display=textInput.value.trim().toLowerCase()===captchaText.toLowerCase()?'block':'none';});
    mathInput.addEventListener('input',function(){tick2.style.display=mathInput.value!=='' && Number(mathInput.value)===mathAnswer?'block':'none';});
    modalBox.querySelector('#verify-captcha').addEventListener('click',function(){
      var textOk=textInput.value.trim().toLowerCase()===captchaText.toLowerCase();
      var mathOk=mathInput.value!=='' && Number(mathInput.value)===mathAnswer;
      if(textOk && mathOk){
        successMsg.style.display='block'; if(navigator.vibrate) navigator.vibrate(100);
        setTimeout(function(){if(modalBg.parentNode) modalBg.parentNode.removeChild(modalBg);onSuccess();},500);
      } else {
        if(navigator.vibrate) navigator.vibrate(180);
        makeChallenge(); errorMsg.style.display='block';
      }
    });
    modalBox.querySelector('#cancel-captcha').addEventListener('click',function(){if(modalBg.parentNode) modalBg.parentNode.removeChild(modalBg);});
    makeChallenge();
  }

  function renderUnlockedLockVault() {
    var container = document.getElementById("lock-vault-box");
    container.innerHTML = '<h4 style="margin-bottom:10px;">Locked Cards Collection</h4>';
    
    var lGrid = document.createElement("div");
    lGrid.className = "bst-grid";
    container.appendChild(lGrid);

    if(lockedCards.length === 0) {
      lGrid.innerHTML = '<div class="bst-empty" style="grid-column:1/-1;">No cards locked yet.</div>';
    } else {
      lockedCards.forEach(function(item, idx) {
        lGrid.appendChild(createCard(item, 'lock', idx));
      });
    }
  }

  var approvedAllDeleteClick = false;
  function verifyPatternBeforeAllDelete(done) {
    if (!vaultPattern || vaultPattern.length < 3) {
      alert("Pehle Look / Card Lock Vault me pattern set karein. Uske baad All Delete kar sakte hain.");
      switchView("lock");
      return;
    }
    if (Date.now() < patternLockUntil) {
      alert("Pattern temporarily locked. " + Math.ceil((patternLockUntil-Date.now())/1000) + " seconds baad try karein.");
      return;
    }
    var wrap=document.createElement("div");
    Object.assign(wrap.style,{position:"fixed",inset:"0",zIndex:"30000",background:"rgba(0,0,0,.88)",display:"flex",alignItems:"center",justifyContent:"center",padding:"14px"});
    var box=document.createElement("div");
    box.className="bst-vault-lock-screen";
    box.style.cssText+=";width:min(420px,100%);max-width:420px;box-sizing:border-box;max-height:94vh;overflow:auto;";
    box.innerHTML='<h3 style="margin:0">Confirm Pattern to Delete</h3><p style="font-size:13px;color:var(--muted)">All Delete karne ke liye apna saved pattern draw karein.</p><div class="pattern-grid" id="all-delete-pattern"></div><div id="all-delete-msg" style="color:#ff5364;font-size:13px"></div><button class="bst-sub-btn danger" id="all-delete-cancel">Cancel</button>';
    wrap.appendChild(box);document.body.appendChild(wrap);
    var grid=box.querySelector('#all-delete-pattern'), entered=[];
    for(var i=1;i<=9;i++){var dot=document.createElement('div');dot.className='pattern-dot';dot.dataset.id=i;dot.innerHTML='<div style="width:14px;height:14px;border-radius:50%;background:var(--orange-light)"></div>';grid.appendChild(dot);}
    function close(){if(wrap.parentNode)wrap.parentNode.removeChild(wrap);}
    enablePatternSwipe(grid,function(){return entered;},function(){
      if(!entered.length)return;
      var ok=entered.length===vaultPattern.length&&entered.every(function(v,i){return v===vaultPattern[i];});
      if(ok){patternFailedAttempts=0;localStorage.setItem('bst_pattern_failures','0');close();done();return;}
      patternFailedAttempts++;localStorage.setItem('bst_pattern_failures',String(patternFailedAttempts));
      if(patternFailedAttempts>=3){patternFailedAttempts=0;patternLockUntil=Date.now()+30000;localStorage.setItem('bst_pattern_failures','0');localStorage.setItem('bst_pattern_lock_until',String(patternLockUntil));box.querySelector('#all-delete-msg').textContent='Too many wrong attempts. Try again in 30 seconds.';grid.style.pointerEvents='none';setTimeout(function(){close();},30000);return;}
      box.querySelector('#all-delete-msg').textContent='Wrong pattern. Attempt '+patternFailedAttempts+' of 3.';
      entered=[];grid.querySelectorAll('.pattern-dot').forEach(function(d){d.classList.remove('selected');});var pl=grid.querySelector('.pattern-lines polyline');if(pl)pl.setAttribute('points','');
    });
    box.querySelector('#all-delete-cancel').addEventListener('click',close);
  }
  document.addEventListener('click', function(e){
    var target=e.target && e.target.closest ? e.target.closest('#saved-all-del,#history-clear-all,#private-all-del,#cat-all-del') : null;
    if(!target || approvedAllDeleteClick) return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    verifyPatternBeforeAllDelete(function(){approvedAllDeleteClick=true;target.click();approvedAllDeleteClick=false;});
  }, true);

  /* PAGINATION */
  function renderPagination(totalPages) {
    pagination.innerHTML = "";
    var previous = document.createElement("button");
    previous.type = "button";
    previous.className = "bst-pag-nav";
    previous.textContent = "Prev";
    previous.title = "Previous";
    previous.disabled = currentPage <= 1;

    previous.addEventListener("click", function () {
      if (currentPage > 1) {
        triggerLoadingAndChangeAction(function() { currentPage--; if (grid) grid.scrollTop = 0; });
      }
    });
    pagination.appendChild(previous);

    // Single-line sliding window: shows up to 7 page buttons, shifts forward smoothly before the last visible button
    var maxVisible = 7;
    var startPage = 1;
    var endPage = totalPages;
    if (totalPages > maxVisible) {
      startPage = Math.max(1, currentPage - (maxVisible - 3));
      endPage = startPage + maxVisible - 1;
      if (endPage > totalPages) {
        endPage = totalPages;
        startPage = Math.max(1, endPage - maxVisible + 1);
      }
    }

    for (var i = startPage; i <= endPage; i++) {
      var pageButton = document.createElement("button");
      pageButton.type = "button";
      pageButton.textContent = String(i);

      if (i === currentPage) {
        pageButton.className = "active";
        pageButton.setAttribute("aria-current", "page");
      }

      pageButton.addEventListener("click", (function (pageNumber) {
        return function () {
          if (pageNumber !== currentPage) {
            triggerLoadingAndChangeAction(function() { currentPage = pageNumber; if (grid) grid.scrollTop = 0; });
          }
        };
      })(i));
      pagination.appendChild(pageButton);
    }

    var next = document.createElement("button");
    next.type = "button";
    next.className = "bst-pag-nav";
    next.textContent = "Next";
    next.disabled = currentPage >= totalPages;

    next.addEventListener("click", function () {
      if (currentPage < totalPages) {
        triggerLoadingAndChangeAction(function() { currentPage++; if (grid) grid.scrollTop = 0; });
      }
    });
    pagination.appendChild(next);
  }

  var loadingTimer = null;
  function triggerLoadingAndChangeAction(callback) {
    if (inlineLoader) inlineLoader.classList.add("active");
    try {
      var tb = document.querySelector(".bst-toolbar");
      if (tb) tb.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (e) {}

    if (loadingTimer) { clearTimeout(loadingTimer); loadingTimer = null; }
    try {
      if (typeof callback === "function") callback();
      updateURLState("home");
      renderPage();
    } catch (err) {
      console.error("Sort/render error:", err);
      try { renderPage(); } catch (e2) {}
    } finally {
      if (inlineLoader) inlineLoader.classList.remove("active");
    }
  }

  var currentAppView = "home";

  function buildAppUrl(view) {
    var v = view || "home";
    var base = window.location.pathname + (window.location.search || "");
    if (v === "home" && (currentPage || 1) === 1 && !searchQuery) return base;
    var hashPart = "#bst_view=" + encodeURIComponent(v) + "&bst_page=" + (currentPage || 1);
    if (searchQuery) hashPart += "&bst_q=" + encodeURIComponent(searchQuery);
    return base + hashPart;
  }

  function updateURLState(view, usePush) {
    var v = view || "home";
    currentAppView = v;
    var newUrl = buildAppUrl(v);
    try { sessionStorage.setItem("bst_current_view_state", JSON.stringify({view:v, page:currentPage, q:searchQuery || ""})); } catch (_) {}
    var stateObj = { view: v, bstApp: true };
    try {
      if (usePush) window.history.pushState(stateObj, "", newUrl);
      else window.history.replaceState(stateObj, "", newUrl);
    } catch (err) {}
  }

  /* Mobile / browser Back: APK (aur doosre pages) se home/cards pe, site se bahar nahi */
  window.addEventListener("popstate", function(e) {
    // Agar APK pe the aur trap active tha \u2192 seedha Home
    if (currentAppView === "apkstore" || currentAppView === "visit" || (e.state && e.state.bstAppTrap) || bstIframeTrapOn) {
      try { window.bstForceHome(); } catch (err) {
        currentAppView = "home";
        switchView("home", true);
      }
      return;
    }
    var v = "home";
    if (e.state && e.state.bstApp && e.state.view) {
      v = e.state.view;
    } else {
      try {
        var params = new URLSearchParams(window.location.search);
        var qv = params.get("view");
        if (qv) v = qv;
      } catch (err) {}
    }
    if (!['home','saved','history','private','lock','category','apkstore','visit'].includes(v)) v = "home";
    currentAppView = v;
    switchView(v, true);
  });

  function renderActivityList(items) {
    grid.innerHTML = "";
    grid.classList.remove("bst-grid-scrollable");
    grid.style.display = "block";
    grid.style.gridTemplateColumns = "none";

    var wrap = document.createElement("div");
    wrap.className = "bst-activity-panel";
    wrap.style.cssText = "border:1px solid var(--border);border-radius:14px;padding:14px 12px;background:var(--card-bg);box-shadow:0 4px 14px rgba(0,0,0,0.22);";

    var title = document.createElement("h3");
    title.textContent = "Explore Related Free Tools";
    title.style.cssText = "margin:0 0 4px;font-size:16px;font-weight:800;color:var(--text);";
    wrap.appendChild(title);

    var sub = document.createElement("p");
    sub.id = "activity-history-label";
    sub.textContent = "Activity history: " + items.length + " records";
    sub.style.cssText = "margin:0 0 12px;font-size:12px;color:var(--muted);";
    wrap.appendChild(sub);

    /* Equal size buttons: Back | Mark | All Delete */
    var actions = document.createElement("div");
    actions.style.cssText = "display:flex;gap:8px;margin-bottom:12px;width:100%;";
    var markLabel = isActivityMarkMode ? "Confirm Delete" : "Mark";
    var markBg = isActivityMarkMode ? "#e53e3e" : "var(--header-bg)";
    actions.innerHTML =
      '<button type="button" id="activity-list-back" style="flex:1;min-width:0;padding:10px 6px;border:none;border-radius:9px;cursor:pointer;font-size:12px;font-weight:800;color:#fff;background:var(--btn-bg);border:1px solid var(--border);">\u2190 Back</button>' +
      '<button type="button" id="activity-list-mark" style="flex:1;min-width:0;padding:10px 6px;border:none;border-radius:9px;cursor:pointer;font-size:12px;font-weight:800;color:#fff;background:' + markBg + ';">' + markLabel + '</button>' +
      '<button type="button" id="activity-list-alldel" style="flex:1;min-width:0;padding:10px 6px;border:none;border-radius:9px;cursor:pointer;font-size:12px;font-weight:800;color:#fff;background:linear-gradient(120deg,#e53e3e,#c53030);">All Delete</button>';
    wrap.appendChild(actions);

    /* Scroll list \u2013 ~4-5 boxes visible */
    var list = document.createElement("div");
    list.style.cssText = "display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;padding-right:4px;overscroll-behavior:contain;";

    if (items.length === 0) {
      var empty = document.createElement("div");
      empty.className = "bst-empty";
      empty.style.padding = "24px 10px";
      empty.textContent = "No activity yet. Visit ya APK click karo \u2013 yahan record dikhega.";
      list.appendChild(empty);
    } else {
      items.forEach(function(item) {
        var row = document.createElement("div");
        row.className = "bst-activity-row";
        row.dataset.toolUrl = item.url || "";
        row.style.cssText = "display:flex;align-items:flex-start;gap:12px;padding:11px 12px;border-radius:11px;border:1px solid var(--border);background:rgba(0,0,0,0.18);box-shadow:0 2px 8px rgba(0,0,0,0.15);";

        if (isActivityMarkMode) {
          var chk = document.createElement("input");
          chk.type = "checkbox";
          chk.className = "activity-select-chk";
          chk.style.cssText = "width:18px;height:18px;margin-top:3px;flex-shrink:0;accent-color:#ff8500;";
          row.appendChild(chk);
          row._selectChk = chk;
        } else {
          var circle = document.createElement("span");
          circle.style.cssText = "width:16px;height:16px;border-radius:50%;border:2px solid var(--orange-light);flex-shrink:0;margin-top:4px;display:inline-block;box-shadow:0 0 6px rgba(255,133,0,0.25);";
          row.appendChild(circle);
        }

        var info = document.createElement("div");
        info.style.cssText = "min-width:0;flex:1;";
        var timeEl = document.createElement("div");
        timeEl.textContent = item._activityTime || "";
        timeEl.style.cssText = "font-size:11px;color:var(--muted);margin-bottom:3px;";
        var nameEl = document.createElement("a");
        nameEl.href = item.url || "#";
        nameEl.target = "_blank";
        nameEl.rel = "noopener noreferrer";
        nameEl.textContent = item.title || "Tool";
        nameEl.style.cssText = "font-size:13px;font-weight:700;color:var(--orange-light);text-decoration:none;word-break:break-word;";
        nameEl.addEventListener("click", function() { handleToolClick(item); });
        info.appendChild(timeEl);
        info.appendChild(nameEl);
        row.appendChild(info);
        list.appendChild(row);
      });
    }

    wrap.appendChild(list);
    grid.appendChild(wrap);

    /* Wire activity list buttons */
    var backBtn = document.getElementById("activity-list-back");
    var markBtn = document.getElementById("activity-list-mark");
    var allDelBtn = document.getElementById("activity-list-alldel");

    if (backBtn) {
      backBtn.onclick = function() {
        isActivityMarkMode = false;
        currentSort = "recent";
        setSortActive("recent");
        currentPage = 1;
        grid.style.display = "";
        grid.style.gridTemplateColumns = "";
        renderPage();
      };
    }
    if (markBtn) {
      markBtn.onclick = function() {
        if (!isActivityMarkMode) {
          isActivityMarkMode = true;
          renderPage();
          return;
        }
        var rows = grid.querySelectorAll(".bst-activity-row");
        var urlsToDelete = [];
        rows.forEach(function(r) {
          if (r._selectChk && r._selectChk.checked && r.dataset.toolUrl) {
            urlsToDelete.push(r.dataset.toolUrl);
          }
        });
        if (urlsToDelete.length) {
          historyList = historyList.filter(function(h) {
            return urlsToDelete.indexOf(h.url) === -1;
          });
          localStorage.setItem("bst_history_list", JSON.stringify(historyList));
          updateBadges();
        }
        isActivityMarkMode = false;
        renderPage();
      };
    }
    if (allDelBtn) {
      allDelBtn.onclick = function() {
        if (!historyList.length) { alert("Activity already empty."); return; }
        if (confirm("Delete all activity records?")) {
          historyList = [];
          localStorage.removeItem("bst_history_list");
          updateBadges();
          isActivityMarkMode = false;
          renderPage();
        }
      };
    }
  }

  function renderPage() {
    var filteredItems = getFilteredItems();
    var totalItems = filteredItems.length;
    var totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    var startIndex = (currentPage - 1) * itemsPerPage;

    /* Hide old activity toolbar – new list has its own buttons */
    if (activityToolbar) activityToolbar.classList.remove("visible");

    if (currentSort === "activity") {
      /* Show full activity list (no card grid) */
      resultsInfo.textContent = "Activity history: " + totalItems + " records";
      renderActivityList(filteredItems);
      if (pagination) pagination.innerHTML = "";
      if (pageInfo) pageInfo.textContent = "";
      if (inlineLoader) inlineLoader.classList.remove("active");
      return;
    }

    var pageItems = filteredItems.slice(startIndex, startIndex + itemsPerPage);
    /* Normal card grid (4 cards per page, no card scroll) */
    if (grid) {
      grid.style.display = "";
      grid.style.gridTemplateColumns = "";
      grid.style.gridTemplateRows = "";
      grid.classList.remove("bst-grid-scrollable");
      grid.innerHTML = "";
    }
    if (inlineLoader) inlineLoader.classList.remove("active");
    if (pageItems.length === 0) {
      var empty = document.createElement("div");
      empty.className = "bst-empty";
      empty.textContent = "No tools found. Try another search.";
      grid.appendChild(empty);
    } else {
      pageItems.forEach(function (item, idx) {
        var cardEl = createCard(item, "home", startIndex + idx);
        grid.appendChild(cardEl);
      });
    }

    var firstItem = totalItems === 0 ? 0 : startIndex + 1;
    var lastItem = Math.min(startIndex + itemsPerPage, totalItems);
    resultsInfo.textContent = "Showing " + firstItem + "\u2013" + lastItem + " of " + totalItems + (currentSection === "apps" ? " apps" : " tools");
    renderPagination(totalPages);
    pageInfo.textContent = "Page " + currentPage + " of " + totalPages;
  }

  function renderSavedView() {
    savedGrid.innerHTML = "";
    var savedEmpty = document.getElementById("saved-empty");
    if (savedTools.length === 0) {
      savedEmpty.style.display = "block";
    } else {
      savedEmpty.style.display = "none";
      savedTools.forEach(function(item, idx) {
        savedGrid.appendChild(createCard(item, 'saved', idx));
      });
    }
  }

  function renderHistoryView() {
    historyListEl.innerHTML = "";
    var historyEmpty = document.getElementById("history-empty");
    if (historyList.length === 0) {
      historyEmpty.style.display = "block";
    } else {
      historyEmpty.style.display = "none";
      historyList.forEach(function(h, index) {
        var itemDiv = document.createElement("div");
        itemDiv.className = "bst-history-item";

        itemDiv.innerHTML = 
          '<div class="bst-history-info">' +
            '<div>' +
              '<div class="bst-history-title-url">' + escapeHTML(h.title) + '</div>' +
              '<a href="' + escapeHTML(h.url) + '" target="_blank" class="bst-history-url" rel="noopener noreferrer">' + escapeHTML(h.url) + '</a>' +
            '</div>' +
            '<div style="text-align:right;">' +
              '<div class="bst-history-meta">' + escapeHTML(h.time) + '</div>' +
              '<div style="font-size:11px; color:var(--orange-light); font-weight:700; margin-top:2px;">Views: ' + (h.viewsCount || 1).toLocaleString() + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="bst-history-buttons-row">' +
            '<button class="bst-slim-btn copy-url" data-url="' + escapeHTML(h.url) + '">Copy URL</button>' +
            '<a href="' + escapeHTML(h.url) + '" target="_blank" class="bst-slim-btn" rel="noopener noreferrer">Open URL</a>' +
            '<button class="bst-slim-btn share-url" data-title="' + escapeHTML(h.title) + '" data-url="' + escapeHTML(h.url) + '">Share</button>' +
            '<button class="bst-slim-btn del del-single" data-index="' + index + '">Delete</button>' +
          '</div>';

        itemDiv.querySelector('.copy-url').addEventListener('click', function() {
          navigator.clipboard.writeText(h.url);
          alert("URL Copied!");
        });

        itemDiv.querySelector('.share-url').addEventListener('click', function() {
          if (navigator.share) {
            navigator.share({ title: h.title, url: h.url }).catch(function(){});
          } else {
            navigator.clipboard.writeText(h.url);
            alert("URL Copied!");
          }
        });

        itemDiv.querySelector('.del-single').addEventListener('click', function() {
          historyList.splice(index, 1);
          localStorage.setItem("bst_history_list", JSON.stringify(historyList));
          updateBadges();
          renderHistoryView();
        });

        historyListEl.appendChild(itemDiv);
      });
    }
  }

  var apkDownloadTimer = null;

  function renderVisitView() {
    try {
      if (typeof window.bstArmBackTrap === "function") window.bstArmBackTrap();
    } catch (err) {}
    var item = currentVisitItem || { title: "Tool", url: "#" };
    var iframe = document.getElementById("visit-iframe");
    var openExt = document.getElementById("visit-open-external");
    var fallback = document.getElementById("visit-iframe-fallback");
    var fallbackOpen = document.getElementById("visit-fallback-open");
    var infoPanel = document.getElementById("visit-info-panel");
    var progOverlay = document.getElementById("visit-progress-overlay");
    var progBar = document.getElementById("visit-progress-bar");
    var progPct = document.getElementById("visit-progress-pct");
    var progLabel = document.getElementById("visit-progress-label");
    var progTrack = document.getElementById("visit-progress-track");
    var wrapEl = document.getElementById("visit-iframe-wrap");
    function syncVisitPreviewHeight() {
      if (!wrapEl) return;
      var topOffset = wrapEl.getBoundingClientRect().top;
      var available = Math.floor(window.innerHeight - Math.max(0, topOffset));
      var finalH = Math.max(550, available);
      wrapEl.style.minHeight = "550px";
      wrapEl.style.height = finalH + "px";
    }
    syncVisitPreviewHeight();
    if (!window._visitResizeBound) {
      window._visitResizeBound = true;
      window.addEventListener("resize", function () {
        if (document.body.classList.contains("visit-view-open")) syncVisitPreviewHeight();
      });
    }
    var url = (item.url && String(item.url).trim()) ? String(item.url).trim() : "";

    if (infoPanel) infoPanel.style.display = "none";
    if (fallback) fallback.style.display = "none";

    // Theme: Dark Mode On \u2192 dark progress; Off \u2192 white/safe screen
    var isDark = true;
    try {
      // App ka official flag (default dark on unless "false")
      if (typeof isDarkMode === "boolean") {
        isDark = isDarkMode;
      } else {
        isDark = localStorage.getItem("bst_dark_mode") !== "false";
      }
    } catch (eTh) {
      try { isDark = localStorage.getItem("bst_dark_mode") !== "false"; } catch (e2) { isDark = true; }
    }

    if (progOverlay) {
      var curAccent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#e95a00";
      var curAccentLight = getComputedStyle(document.documentElement).getPropertyValue("--accent-light").trim() || "#f19459";
      if (isDark) {
        progOverlay.style.background = "rgba(9,13,22,0.96)";
        if (progLabel) progLabel.style.color = curAccentLight;
        if (progPct) progPct.style.color = curAccentLight;
        if (progTrack) {
          progTrack.style.background = "rgba(255,255,255,0.1)";
          progTrack.style.borderColor = curAccentLight;
        }
      } else {
        progOverlay.style.background = "#ffffff";
        if (progLabel) progLabel.style.color = curAccent;
        if (progPct) progPct.style.color = curAccent;
        if (progTrack) {
          progTrack.style.background = "rgba(0,0,0,0.08)";
          progTrack.style.borderColor = curAccent;
        }
      }
    }

    if (openExt) {
      if (url && url !== "#") { openExt.href = url; openExt.style.display = ""; }
      else { openExt.href = "#"; openExt.style.display = "none"; }
    }
    if (fallbackOpen) {
      if (url && url !== "#") fallbackOpen.href = url;
      else fallbackOpen.href = "#";
    }

    if (window._visitLoadTimer) { clearTimeout(window._visitLoadTimer); window._visitLoadTimer = null; }
    if (window._visitProgTimer) { clearInterval(window._visitProgTimer); window._visitProgTimer = null; }
    if (window._visitHideTimer) { clearTimeout(window._visitHideTimer); window._visitHideTimer = null; }

    function hideProgress() {
      if (window._visitProgTimer) { clearInterval(window._visitProgTimer); window._visitProgTimer = null; }
      if (window._visitHideTimer) { clearTimeout(window._visitHideTimer); window._visitHideTimer = null; }
      if (progOverlay) progOverlay.style.display = "none";
    }

    function showProgress() {
      if (!progOverlay) return;
      progOverlay.style.display = "flex";
      if (progBar) progBar.style.width = "2%";
      if (progPct) progPct.textContent = "2%";
      var pct = 2;
      // Fast progress \u2013 website ke load ke hisaab se, der tak nahi
      window._visitProgTimer = setInterval(function () {
        if (pct >= 88) return;
        var step = pct < 40 ? 12 : (pct < 75 ? 8 : 4);
        pct = Math.min(92, pct + step);
        if (progBar) progBar.style.width = pct + "%";
        if (progPct) progPct.textContent = pct + "%";
      }, 45);
    }

    // Load complete \u2192 100%, phir ~1s pehle feel: turant 100% + 350ms me hide (site jaldi dikhe)
    function finishProgressThen(cb) {
      if (window._visitProgTimer) { clearInterval(window._visitProgTimer); window._visitProgTimer = null; }
      if (progBar) progBar.style.width = "100%";
      if (progPct) progPct.textContent = "100%";
      // 1 second se pehle hata do \u2013 short delay only so % 100 dikhe
      window._visitHideTimer = setTimeout(function () {
        hideProgress();
        if (typeof cb === "function") cb();
      }, 280);
    }

    if (iframe) {
      iframe.onload = null;
      iframe.onerror = null;

      if (url && url !== "#") {
        var loadOk = false;
        showProgress();

        window._visitClosing = false;
        iframe.onload = function () {
          if (window._visitClosing) { hideProgress(); return; }
          loadOk = true;

          /* Visit site load ke baad outer Blogger page par Back guard ko
             sabse upar rakho, taaki pehla Android Back inner preview/history
             mein na jaye balki seedha App Store Home khole. */
          try {
            if (window.parent && window.parent !== window) {
              window.parent.postMessage({ type: "bst-subview-loaded" }, "*");
            }
          } catch (eBackGuard) {}

          finishProgressThen(function () {
            if (window._visitClosing) return;
            try {
              var doc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
              if (!doc || doc.URL === "about:blank") {
                return;
              }
            } catch (err) {}
          });
        };
        iframe.onerror = function () {
          if (fallback) fallback.style.display = "none";
          finishProgressThen(function () {});
        };
        // Light mode: iframe area white so site colors natural
        try {
          iframe.style.background = isDark ? "#0b0f16" : "#ffffff";
        } catch (eBg) {}
        if (url.indexOf("israr-tool-zone-app-store.html") !== -1) {
          try {
            var tpl = (window.parent && window.parent.document) ? window.parent.document.getElementById("builderCode") : null;
            if (tpl && tpl.innerHTML) {
              /* Preserve the App Store's internal Back-trap calls. */
              var cleanHtml = tpl.innerHTML;
              iframe.removeAttribute("src");
              iframe.srcdoc = cleanHtml;
            } else {
              iframe.src = url;
            }
          } catch (eAppStore) {
            iframe.src = url;
          }
        } else {
          iframe.removeAttribute("srcdoc");
          iframe.src = url;
        }

        // Max wait - agar jaldi load ho gaya to onload pe pehle hide; kabhi false fallback na dikhaye
        window._visitLoadTimer = setTimeout(function () {
          if (window._visitClosing) { hideProgress(); return; }
          if (fallback) fallback.style.display = "none";
          finishProgressThen(function () {
            if (fallback) fallback.style.display = "none";
          });
        }, 1600);
      } else {
        iframe.src = "about:blank";
        hideProgress();
        if (fallback) fallback.style.display = "block";
      }
    }
    document.title = "Techno israr app Store";
  }

  function getVisitInfoArticle(item) {
    var name = (item && item.title) ? item.title : "Israr Tool Zone Tool";
    var url = (item && item.url) ? item.url : "";
    return (
      "<p><strong>" + name + "</strong> Techno israr app Store ke free online tools me se ek hai. Is tool ko aap browser me bilkul free use kar sakte ho \u2014 koi signup, login ya payment ki zarurat nahi.</p>" +
      "<p>Israr Tool Zone ka goal simple hai: daily digital kaam (Blogger, SEO, HTML, study, verification, content writing) ke liye useful tools ek clean mobile-first interface me dena. Har tool fast load hota hai, mobile pe smooth chalta hai, aur focus mode me kaam asaan rehta hai.</p>" +
      "<p>Is page se aap tool ka web version dekh rahe ho. <strong>Open Browser</strong> se full site alag tab me khulegi, <strong>URL Copy</strong> se link clipboard pe copy ho jayega, aur <strong>Back</strong> se App Store ke cards pe wapas aa sakte ho.</p>" +
      "<p>Official tools sirf Israr Tool Zone / related pages se use karein taaki safe aur updated features milte rahein. Offline ke liye APK option bhi cards pe available hai jahan link add kiya gaya ho.</p>" +
      (url ? ("<p style=\"margin-top:10px;word-break:break-all;font-size:12px;color:var(--muted);\">Link: " + url + "</p>") : "")
    );
  }

  function renderApkStoreView() {
    try {
      if (viewHome) { viewHome.classList.remove("active"); viewHome.style.display = "none"; }
      if (viewApkStore) { viewApkStore.classList.add("active"); viewApkStore.style.display = "block"; }
    } catch (_) {}
    // Arm back trap \u2013 system Back pe Home (cards)
    try {
      if (typeof window.bstArmBackTrap === "function") window.bstArmBackTrap();
      else if (window.parent && window.parent !== window && typeof window.parent.bstPushAppTrap === "function") {
        window.parent.bstPushAppTrap();
      }
    } catch (err) {}

    var toolNameEl = document.getElementById("apk-store-tool-name");
    var downloadBtn = document.getElementById("apk-download-btn");
    var visitBtn = document.getElementById("apk-visit-btn");
    var shareBtn = document.getElementById("apk-share-btn");
    var item = currentApkItem || { title: "Israr Tool Zone Tool", apkUrl: "#", url: "#" };

    if (toolNameEl) {
      toolNameEl.textContent = item.title || "Israr Tool Zone Tool";
    }

    var apkHref = (item.apkUrl && String(item.apkUrl).trim() && String(item.apkUrl).trim() !== "#")
      ? String(item.apkUrl).trim()
      : "";

    /* Download APK: 10s progress bar on first click; instant download if already completed for this URL */
    var progressWrap = document.getElementById("apk-progress-wrap");
    var progressBar = document.getElementById("apk-progress-bar");
    var progressPct = document.getElementById("apk-progress-pct");
    var shortTitle = document.getElementById("apk-short-title");
    if (shortTitle) shortTitle.textContent = (item.title || "This tool") + " APK";

    if (!window._apkCompletedUrls) {
      try {
        window._apkCompletedUrls = JSON.parse(sessionStorage.getItem("bst_apk_completed_urls") || "[]");
      } catch (e0) {
        window._apkCompletedUrls = [];
      }
      if (!Array.isArray(window._apkCompletedUrls)) window._apkCompletedUrls = [];
    }

    function markApkCompleted(u) {
      if (!u) return;
      if (window._apkCompletedUrls.indexOf(u) === -1) {
        window._apkCompletedUrls.push(u);
        try {
          sessionStorage.setItem("bst_apk_completed_urls", JSON.stringify(window._apkCompletedUrls));
        } catch (e1) {}
      }
    }

    function hasApkCompleted(u) {
      return !!(u && window._apkCompletedUrls && window._apkCompletedUrls.indexOf(u) !== -1);
    }

    function triggerApkDownload(u) {
      markApkCompleted(u);
      try {
        var a = document.createElement("a");
        a.href = u;
        a.setAttribute("download", "");
        a.setAttribute("target", "_blank");
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (eA) {}
      try {
        window.location.href = u;
      } catch (eL) {}
    }

    if (downloadBtn) {
      if (apkDownloadTimer) { clearInterval(apkDownloadTimer); apkDownloadTimer = null; }
      downloadBtn.href = "javascript:void(0)";
      downloadBtn.removeAttribute("target");
      downloadBtn.style.opacity = "1";
      downloadBtn.style.pointerEvents = "auto";
      downloadBtn.textContent = "Download APK";
      if (progressWrap) progressWrap.style.display = "none";
      if (progressBar) progressBar.style.width = "1%";
      if (progressPct) progressPct.textContent = "1%";

      downloadBtn.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        if (!apkHref) {
          alert("Is tool ka APK link abhi available nahi hai. Jald hi add kiya jayega.");
          return;
        }
        if (apkDownloadTimer) return;

        // Agar is tool ke liye 10s timer pehle poora ho chuka hai to dobara timer nahi chalega - turant download!
        if (hasApkCompleted(apkHref)) {
          if (progressWrap) progressWrap.style.display = "none";
          triggerApkDownload(apkHref);
          return;
        }

        // Pehli baar: 10 seconds progress bar (1 -> 99% ~100ms step, phir 100% aur download)
        downloadBtn.style.pointerEvents = "none";
        downloadBtn.style.opacity = "0.85";
        if (progressWrap) progressWrap.style.display = "block";

        var pct = 1;
        if (progressBar) progressBar.style.width = "1%";
        if (progressPct) progressPct.textContent = "1%";

        apkDownloadTimer = setInterval(function() {
          pct += 1;
          if (pct >= 99) {
            pct = 99;
            if (progressBar) progressBar.style.width = "99%";
            if (progressPct) progressPct.textContent = "99%";
            clearInterval(apkDownloadTimer);
            apkDownloadTimer = null;
            setTimeout(function() {
              if (progressBar) progressBar.style.width = "100%";
              if (progressPct) progressPct.textContent = "100%";
              downloadBtn.style.pointerEvents = "auto";
              downloadBtn.style.opacity = "1";
              markApkCompleted(apkHref);
              triggerApkDownload(apkHref);
            }, 200);
            return;
          }
          if (progressBar) progressBar.style.width = pct + "%";
          if (progressPct) progressPct.textContent = pct + "%";
        }, 100);
      };
    }

    if (visitBtn) {
      var toolUrl = (item.url && String(item.url).trim()) ? String(item.url).trim() : "#";
      visitBtn.href = toolUrl;
      visitBtn.target = "_blank";
      visitBtn.rel = "noopener noreferrer";
      visitBtn.onclick = function() {
        if (toolUrl && toolUrl !== "#") handleToolClick(item);
      };
    }

    /* Share \u2013 system share sheet: APK details + real host page link (not about:srcdoc) */
    if (shareBtn) {
      shareBtn.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();

        // Real website URL nikaalo (iframe srcdoc me about:srcdoc aata hai, isliye parent/top use karo)
        var pageUrl = "";
        try {
          if (window.top && window.top.location && window.top.location.href && window.top.location.href.indexOf("http") === 0) {
            pageUrl = window.top.location.href.split("?")[0].split("#")[0];
          }
        } catch (err) {}
        if (!pageUrl) {
          try {
            if (window.parent && window.parent.location && window.parent.location.href && window.parent.location.href.indexOf("http") === 0) {
              pageUrl = window.parent.location.href.split("?")[0].split("#")[0];
            }
          } catch (err2) {}
        }
        if (!pageUrl || pageUrl.indexOf("about:") === 0 || pageUrl.indexOf("srcdoc") !== -1) {
          var can = document.querySelector('link[rel="canonical"]');
          if (can && can.href && can.href.indexOf("http") === 0) {
            pageUrl = can.href.split("?")[0].split("#")[0];
          }
        }
        // Last fallback \u2013 main site
        if (!pageUrl || pageUrl.indexOf("about:") === 0 || pageUrl.indexOf("srcdoc") !== -1) {
          pageUrl = "https://isrartoolzone.blogspot.com/";
        }

        var toolName = (item.title || "Israr Tool Zone Tool").replace(/&#8211;|&#x2013;|&ndash;|\u2013/gi, "-").replace(/&#8212;|&#x2014;|&mdash;|\u2014/gi, "-");
        // Clean title \u2013 koi HTML entity nahi
        var shareTitle = "Techno israr app Store - " + toolName;

        // Pehle app ki information, niche usi website ka link
        var shareText =
          shareTitle + "\n\n" +
          "Techno israr app Store se free tools ka official APK download karo.\n" +
          "Offline access, fast performance, home screen icon, secure download.\n" +
          "70+ free tools - Blogger, SEO, HTML, study - bina signup.\n\n" +
          "Tool: " + toolName + "\n\n" +
          "Website Link:\n" + pageUrl;

        function openWhatsApp() {
          window.open("https://wa.me/?text=" + encodeURIComponent(shareText), "_blank");
        }

        // Mobile system share (Android/iOS share sheet)
        if (navigator.share) {
          var data = { title: shareTitle, text: shareText, url: pageUrl };
          var doShare = function(payload) {
            return navigator.share(payload);
          };
          // Prefer canShare when available
          if (navigator.canShare && !navigator.canShare(data)) {
            data = { text: shareText };
          }
          doShare(data).catch(function(err) {
            if (err && err.name === "AbortError") return; // user cancelled
            // second try: text only (some WebViews fail with url+text)
            doShare({ text: shareText }).catch(function() {
              openWhatsApp();
            });
          });
        } else {
          // No Web Share API \u2192 WhatsApp direct (no alert popup)
          openWhatsApp();
        }
      };
    }

    document.title = "Techno israr app Store - " + (item.title || "Free Tools");
  }

  function switchView(viewName, fromPopstate) {
    viewName = viewName || "home";

    currentAppView = viewName;

    [viewHome, viewSaved, viewHistory, viewPrivate, viewLock, viewCategory, viewApkStore, viewVisit].forEach(function(vEl) {
      if (vEl) {
        vEl.classList.remove("active");
        vEl.style.display = "none";
      }
    });
    document.body.classList.toggle("visit-view-open", viewName === "visit");

    var vipActions = document.querySelector(".bst-vip-actions");
    var dualBar = document.querySelector(".bst-dual-bar");
    if (viewName === "apkstore" || viewName === "visit") {
      if (vipActions) vipActions.style.display = "none";
      if (dualBar) dualBar.style.display = "none";
    } else {
      if (vipActions) vipActions.style.display = "";
      if (dualBar) dualBar.style.display = "";
    }

    if (mainFooter) mainFooter.style.display = (viewName === "home") ? "block" : "none";

    try {
      if (viewName === "saved") {
        viewSaved.classList.add("active"); viewSaved.style.display = "block";
        renderSavedView();
      } else if (viewName === "history") {
        viewHistory.classList.add("active"); viewHistory.style.display = "block";
        renderHistoryView();
      } else if (viewName === "private") {
        viewPrivate.classList.add("active"); viewPrivate.style.display = "block";
        renderPrivateView();
      } else if (viewName === "lock") {
        viewLock.classList.add("active"); viewLock.style.display = "block";
        renderLockView();
      } else if (viewName === "category") {
        viewCategory.classList.add("active"); viewCategory.style.display = "block";
        renderCategoryView();
      } else if (viewName === "apkstore") {
        if (viewApkStore) { viewApkStore.classList.add("active"); viewApkStore.style.display = "block"; }
        renderApkStoreView();
      } else if (viewName === "visit") {
        if (viewVisit) {
          viewVisit.classList.add("active");
          viewVisit.style.display = "flex";
        }
        try { if (typeof window.bstArmBackTrap === "function") window.bstArmBackTrap(); } catch (_) {}
        renderVisitView();
        requestAnimationFrame(function() { window.dispatchEvent(new Event("resize")); });
      } else {
        if (viewVisit) { viewVisit.classList.remove("active"); viewVisit.style.setProperty("display", "none", "important"); }
        if (viewApkStore) { viewApkStore.classList.remove("active"); viewApkStore.style.setProperty("display", "none", "important"); }
        viewHome.classList.add("active");
        viewHome.style.setProperty("display", "block", "important");
        renderPage();
      }
    } catch (err) {
      console.error("switchView render error:", err);
      viewHome.classList.add("active");
      try { renderPage(); } catch (e2) {}
    }
  }

  /* EVENT LISTENERS */
  document.getElementById("vip-theme-btn").addEventListener("click", function() {
    currentThemeIdx++;
    var maxThemes = Math.min(30, vipThemes.length);
    if (currentThemeIdx > maxThemes) currentThemeIdx = 1;
    applyTheme(currentThemeIdx);
  });

  document.getElementById("vip-darkmode-btn").addEventListener("click", function() {
    isDarkMode = !isDarkMode;
    applyDarkMode();
  });

  var _btn_vip_saved_btn = document.getElementById("vip-saved-btn");
  if (_btn_vip_saved_btn) _btn_vip_saved_btn.addEventListener("click", function() {
    if(drawer.classList.contains("open")) toggleMenu();
    switchView("saved");
  });

  var _btn_vip_history_btn = document.getElementById("vip-history-btn"); if (_btn_vip_history_btn) _btn_vip_history_btn.addEventListener("click", function() {
    if(drawer.classList.contains("open")) toggleMenu();
    switchView("history");
  });

  var _btn_vip_home_quick_btn = document.getElementById("vip-home-quick-btn");
  if (_btn_vip_home_quick_btn) _btn_vip_home_quick_btn.addEventListener("click", function() {
    if(drawer.classList.contains("open")) toggleMenu();
    switchView("home");
  });

  var _btn_vip_game = document.getElementById("vip-game-btn");
  var _btn_vip_apps = document.getElementById("vip-apps-btn");
  function setSectionActive(sec) {
    currentSection = sec;
    if (_btn_vip_game) _btn_vip_game.classList.toggle("active", sec === "game");
    if (_btn_vip_apps) _btn_vip_apps.classList.toggle("active", sec === "apps");
    currentPage = 1;
    switchView("home");
    renderPage();
  }
  if (_btn_vip_game) _btn_vip_game.addEventListener("click", function() {
    if (drawer.classList.contains("open")) toggleMenu();
    setSectionActive("game");
  });
  if (_btn_vip_apps) _btn_vip_apps.addEventListener("click", function() {
    if (drawer.classList.contains("open")) toggleMenu();
    setSectionActive("apps");
  });

  var _btn_vip_private_btn = document.getElementById("vip-private-btn"); if (_btn_vip_private_btn) _btn_vip_private_btn.addEventListener("click", function() {
    if(drawer.classList.contains("open")) toggleMenu();
    switchView("private");
  });

  var _btn_vip_lock_btn = document.getElementById("vip-lock-btn"); if (_btn_vip_lock_btn) _btn_vip_lock_btn.addEventListener("click", function() {
    if(drawer.classList.contains("open")) toggleMenu();
    switchView("lock");
  });

  var _btn_vip_category_btn = document.getElementById("vip-category-btn"); if (_btn_vip_category_btn) _btn_vip_category_btn.addEventListener("click", function() {
    if(drawer.classList.contains("open")) toggleMenu();
    switchView("category");
  });

  document.getElementById("saved-back-btn").addEventListener("click", function() { switchView("home"); });

  var visitBackBtn = document.getElementById("visit-back-btn");
  if (visitBackBtn) visitBackBtn.addEventListener("click", function() {
    window._visitClosing = true;
    try {
      if (window._visitLoadTimer) { clearTimeout(window._visitLoadTimer); window._visitLoadTimer = null; }
      if (window._visitProgTimer) { clearInterval(window._visitProgTimer); window._visitProgTimer = null; }
      if (window._visitHideTimer) { clearTimeout(window._visitHideTimer); window._visitHideTimer = null; }
      var fb = document.getElementById("visit-iframe-fallback");
      if (fb) fb.style.display = "none";
      var po = document.getElementById("visit-progress-overlay");
      if (po) po.style.display = "none";
      var iframe = document.getElementById("visit-iframe");
      if (iframe) {
        iframe.onload = null;
        iframe.onerror = null;
        iframe.src = "about:blank";
      }
    } catch (e) {}
    try {
      if (typeof window.bstForceHome === "function") window.bstForceHome();
      else switchView("home");
    } catch (err) {
      switchView("home");
    }
    setTimeout(function() { window._visitClosing = false; }, 200);
  });

  var visitCopyBtn = document.getElementById("visit-copy-url-btn");
  if (visitCopyBtn) visitCopyBtn.addEventListener("click", function() {
    var item = currentVisitItem || {};
    var url = (item.url && String(item.url).trim()) ? String(item.url).trim() : "";
    if (!url || url === "#") { alert("URL available nahi hai."); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function() {
        visitCopyBtn.textContent = "Copied!";
        setTimeout(function() { visitCopyBtn.textContent = "URL Copy"; }, 1500);
      }).catch(function() {
        prompt("URL copy karein:", url);
      });
    } else {
      prompt("URL copy karein:", url);
    }
  });

  var visitInfoBtn = document.getElementById("visit-info-btn");
  if (visitInfoBtn) visitInfoBtn.addEventListener("click", function() {
    var panel = document.getElementById("visit-info-panel");
    var body = document.getElementById("visit-info-body");
    var title = document.getElementById("visit-info-title");
    var item = currentVisitItem || { title: "Tool", url: "#" };
    if (!panel) return;
    if (panel.style.display === "block") {
      panel.style.display = "none";
      return;
    }
    if (title) title.textContent = (item.title || "Tool") + " - Info";
    if (body) body.innerHTML = getVisitInfoArticle(item);
    panel.style.display = "block";
    try { panel.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
  });

  var visitInfoClose = document.getElementById("visit-info-close");
  if (visitInfoClose) visitInfoClose.addEventListener("click", function() {
    var panel = document.getElementById("visit-info-panel");
    if (panel) panel.style.display = "none";
  });
  document.getElementById("history-back-btn").addEventListener("click", function() { switchView("home"); });
  document.getElementById("private-back-btn").addEventListener("click", function() { switchView("home"); });
  document.getElementById("lock-back-btn").addEventListener("click", function() { switchView("home"); });
  document.getElementById("cat-back-btn").addEventListener("click", function() { switchView("home"); });
  var apkStoreBack = document.getElementById("apk-store-back-btn");
  if (apkStoreBack) apkStoreBack.addEventListener("click", function() {
    if (currentAppView === "apkstore") {
      try {
        if (typeof window.bstForceHome === "function") window.bstForceHome();
        else { currentAppView = "home"; switchView("home", true); }
      } catch (err) {
        currentAppView = "home";
        switchView("home", true);
      }
    } else {
      switchView("home");
    }
  });

  document.getElementById("saved-save-btn").addEventListener("click", function() { switchView("home"); });
  document.getElementById("history-home-btn").addEventListener("click", function() { switchView("home"); });

  document.getElementById("menu-home").addEventListener("click", function(e) { toggleMenu(); });
  document.getElementById("menu-saved").addEventListener("click", function(e) { e.preventDefault(); toggleMenu(); switchView("saved"); });
  document.getElementById("menu-history").addEventListener("click", function(e) { e.preventDefault(); toggleMenu(); switchView("history"); });
  document.getElementById("menu-private").addEventListener("click", function(e) { e.preventDefault(); toggleMenu(); switchView("private"); });
  document.getElementById("menu-lock").addEventListener("click", function(e) { e.preventDefault(); toggleMenu(); switchView("lock"); });
  document.getElementById("menu-category").addEventListener("click", function(e) { e.preventDefault(); toggleMenu(); switchView("category"); });

  document.getElementById("saved-all-del").addEventListener("click", function() {
    if (confirm("Delete all saved tools?")) {
      savedTools = [];
      localStorage.removeItem("bst_saved_tools");
      updateBadges();
      renderSavedView();
    }
  });

  document.getElementById("saved-mark-del").addEventListener("click", function() {
    isSavedMarkDelMode = !isSavedMarkDelMode;
    var btn = document.getElementById("saved-mark-del");
    btn.style.background = isSavedMarkDelMode ? "#319795" : "#e53e3e";
    btn.textContent = isSavedMarkDelMode ? "Confirm Delete" : "Mark Delete";

    if (!isSavedMarkDelMode) {
      var sGrid = document.getElementById("saved-grid");
      if (sGrid) {
        var cards = sGrid.querySelectorAll(".bst-item-container");
        var newSaved = [];
        cards.forEach(function(c, idx) {
          if (c._selectChk && c._selectChk.checked) {
            // deleted
          } else {
            newSaved.push(savedTools[idx]);
          }
        });
        savedTools = newSaved;
        localStorage.setItem("bst_saved_tools", JSON.stringify(savedTools));
        updateBadges();
      }
    }
    renderSavedView();
  });

  document.getElementById("history-clear-all").addEventListener("click", function() {
    if (confirm("Clear all history?")) {
      historyList = [];
      localStorage.removeItem("bst_history_list");
      updateBadges();
      renderHistoryView();
    }
  });

  document.getElementById("history-mark-del").addEventListener("click", function() {
    if(confirm("Delete selected history records?")) {
      historyList = [];
      localStorage.setItem("bst_history_list", JSON.stringify(historyList));
      updateBadges();
      renderHistoryView();
    }
  });

  document.getElementById("private-new-card").addEventListener("click", function() {
    showPrivatePanel("main");
    var form = document.getElementById("private-create-form");
    form.style.display = "block";
    form.scrollIntoView({behavior:"smooth", block:"start"});
    setTimeout(function(){ document.getElementById("p-title").focus({preventScroll:true}); }, 250);
  });
  document.getElementById("p-cancel-btn").addEventListener("click", function() {
    document.getElementById("private-create-form").style.display = "none";
  });
  document.getElementById("private-recovery").addEventListener("click", function() {
    showPrivatePanel("recovery");
    loadPrivateRecoveryGrid();
  });
  document.getElementById("private-activity").addEventListener("click", function() {
    showPrivatePanel("activity");
    renderPrivateActivity();
  });
  document.getElementById("recovery-back").addEventListener("click", function() {
    showPrivatePanel("main");
    loadPrivateCardsGrid();
  });
  document.getElementById("p-save-btn").addEventListener("click", function() {
    var title = document.getElementById("p-title").value.trim();
    var url = document.getElementById("p-url").value.trim();
    var imgUrl = document.getElementById("p-img").value.trim();
    if (!title) { alert("Private Card ka title zaroor dalein."); document.getElementById("p-title").focus(); return; }
    if (!url) { alert("Website domain or URL zaroor dalein (example.com ya https://example.com)."); document.getElementById("p-url").focus(); return; }
    if (!/^https?:\/\//i.test(url)) url = "https://" + url.replace(/^\/+/, "");
    try { var parsed = new URL(url); if (!["http:","https:"].includes(parsed.protocol) || !parsed.hostname || parsed.hostname.indexOf(".") < 0) throw new Error(); url = parsed.href; }
    catch(e) { alert("Valid website domain/URL dalein, jaise example.com ya https://example.com"); document.getElementById("p-url").focus(); return; }
    if (imgUrl) {
      try { var parsedImg = new URL(imgUrl); if (!["http:","https:"].includes(parsedImg.protocol)) throw new Error(); }
      catch(e) { alert("Please enter a valid image URL or leave it blank."); document.getElementById("p-img").focus(); return; }
    }
    var newPrivateCard = {title:title, url:url, imgUrl:imgUrl, views:0, createdAt:new Date().toISOString()};
    privateCards.push(newPrivateCard);
    localStorage.setItem("bst_private_cards", JSON.stringify(privateCards));
    logPrivateActivity("Private card created", newPrivateCard, "Website URL added");
    ["p-title","p-url","p-img"].forEach(function(id){document.getElementById(id).value="";});
    document.getElementById("private-create-form").style.display = "none";
    loadPrivateCardsGrid();
  });

  document.getElementById("private-all-del").addEventListener("click", function() {
    if (confirm("Delete all private cards?")) {
      var now = Date.now();
      privateCards.forEach(function(item){
        var removed = Object.assign({}, item, {deletedAt:now});
        privateRecovery.push(removed);
        logPrivateActivity("Card deleted to Recovery", removed, "All Delete");
      });
      localStorage.setItem("bst_private_recovery", JSON.stringify(privateRecovery));
      privateCards = [];
      localStorage.setItem("bst_private_cards", JSON.stringify(privateCards));
      loadPrivateCardsGrid();
    }
  });

  document.getElementById("private-mark-del").addEventListener("click", function() {
    isPrivMarkDelMode = !isPrivMarkDelMode;
    var btn = document.getElementById("private-mark-del");
    btn.textContent = isPrivMarkDelMode ? "Confirm Delete" : "Mark Delete";
    if (!isPrivMarkDelMode) {
      var cards = document.querySelectorAll("#private-grid .bst-item-container");
      var keep = [], now = Date.now();
      cards.forEach(function(c, idx) {
        if (c._selectChk && c._selectChk.checked) {
          var removed = Object.assign({}, privateCards[idx], {deletedAt:now});
          privateRecovery.push(removed);
          logPrivateActivity("Card deleted to Recovery", removed, "Mark Delete");
        } else keep.push(privateCards[idx]);
      });
      privateCards = keep;
      localStorage.setItem("bst_private_cards", JSON.stringify(privateCards));
      localStorage.setItem("bst_private_recovery", JSON.stringify(privateRecovery));
    }
    loadPrivateCardsGrid();
  });

  document.getElementById("recovery-mark").addEventListener("click", function() {
    var cards = document.querySelectorAll("#recovery-grid .bst-item-container");
    var keep = [], restore = [];
    cards.forEach(function(c, idx) {
      if (c._selectChk && c._selectChk.checked) restore.push(privateRecovery[idx]);
      else keep.push(privateRecovery[idx]);
    });
    restore.forEach(function(item){ logPrivateActivity("Card restored", item, "Restored from Recovery"); });
    privateCards = privateCards.concat(restore.map(function(item){ var copy=Object.assign({},item); delete copy.deletedAt; return copy; }));
    privateRecovery = keep;
    localStorage.setItem("bst_private_cards", JSON.stringify(privateCards));
    localStorage.setItem("bst_private_recovery", JSON.stringify(privateRecovery));
    loadPrivateRecoveryGrid();
  });
  document.getElementById("recovery-all").addEventListener("click", function() {
    if (!privateRecovery.length) return;
    privateRecovery.forEach(function(item){ logPrivateActivity("Card restored", item, "All Recover"); });
    privateCards = privateCards.concat(privateRecovery.map(function(item){var copy=Object.assign({},item);delete copy.deletedAt;return copy;}));
    privateRecovery = [];
    localStorage.setItem("bst_private_cards", JSON.stringify(privateCards));
    localStorage.setItem("bst_private_recovery", JSON.stringify(privateRecovery));
    loadPrivateRecoveryGrid();
  });
  document.getElementById("recovery-permanent").addEventListener("click", function() {
    if (!confirm("Permanently delete all cards in Recovery?")) return;
    privateRecovery.forEach(function(item){ logPrivateActivity("Permanent delete", item, "Removed from Recovery"); });
    privateRecovery = [];
    localStorage.setItem("bst_private_recovery", JSON.stringify(privateRecovery));
    loadPrivateRecoveryGrid();
  });

  document.getElementById("private-backup").addEventListener("click", function() {
    logPrivateActivity("Private cards backup", {title:"Private Cards"}, "Cards in backup: " + privateCards.length);
    var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(privateCards));
    var dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", "private_cards_backup.json");
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
  });

  document.getElementById("private-import").addEventListener("click", function() {
    document.getElementById("import-file-input").click();
  });

  document.getElementById("import-file-input").addEventListener("change", function(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function(evt) {
      try {
        var imported = JSON.parse(evt.target.result);
        if (Array.isArray(imported)) {
          privateCards = privateCards.concat(imported);
          logPrivateActivity("Private cards imported", {title:"Private Cards"}, "Imported cards: " + imported.length);
          localStorage.setItem("bst_private_cards", JSON.stringify(privateCards));
          loadPrivateCardsGrid();
          alert("Private cards imported successfully!");
        } else {
          alert("Invalid backup file format.");
        }
      } catch(err) {
        alert("Error parsing JSON file.");
      }
    };
    reader.readAsText(file);
  });

  searchInput.addEventListener("focus", openSearchHistory);
  searchInput.addEventListener("click", openSearchHistory);
  searchInput.addEventListener("input", function () {
    searchQuery = searchInput.value.trim();
    currentPage = 1;
    updateURLState("home");
    renderPage();
    if (searchHistory.length) openSearchHistory();
  });
  searchInput.addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      saveCurrentSearch();
      searchQuery = searchInput.value.trim();
      currentPage = 1;
      updateURLState("home");
      renderPage();
      closeSearchHistory();
      searchInput.blur();
    } else if (e.key === "Escape") {
      closeSearchHistory();
    }
  });
  if (searchSubmitBtn) searchSubmitBtn.addEventListener("click", function() {
    saveCurrentSearch();
    searchQuery = searchInput.value.trim();
    currentPage = 1;
    updateURLState("home");
    renderPage();
    closeSearchHistory();
    searchInput.blur();
  });
  document.addEventListener("click", function(e) {
    var searchBox = document.getElementById("bst-search-box");
    if (searchBox && !searchBox.contains(e.target)) closeSearchHistory();
  });

  function setSortActive(sortName) {
    [recentBtn, topBtn, rankingBtn, activityBtn].forEach(function(btn) {
      if (btn) btn.classList.remove("active");
    });
    if (sortName === "recent" && recentBtn) recentBtn.classList.add("active");
    if (sortName === "top" && topBtn) topBtn.classList.add("active");
    if (sortName === "ranking" && rankingBtn) rankingBtn.classList.add("active");
    if (sortName === "activity" && activityBtn) activityBtn.classList.add("active");
  }

  recentBtn.addEventListener("click", function () {
    if (currentSort === "recent") return;
    triggerLoadingAndChangeAction(function() {
      currentSort = "recent";
      setSortActive("recent");
      currentPage = 1;
    });
  });

  topBtn.addEventListener("click", function () {
    if (currentSort === "top") return;
    triggerLoadingAndChangeAction(function() {
      currentSort = "top";
      setSortActive("top");
      currentPage = 1;
    });
  });

  if (rankingBtn) rankingBtn.addEventListener("click", function () {
    if (currentSort === "ranking") return;
    triggerLoadingAndChangeAction(function() {
      currentSort = "ranking";
      setSortActive("ranking");
      currentPage = 1;
    });
  });

  if (activityBtn) activityBtn.addEventListener("click", function () {
    if (currentSort === "activity") return;
    triggerLoadingAndChangeAction(function() {
      currentSort = "activity";
      setSortActive("activity");
      currentPage = 1;
    });
  });

  /* Activity Mark / All Delete */
  var activityMarkBtn = document.getElementById("activity-mark-btn");
  var activityAllDelBtn = document.getElementById("activity-all-del-btn");

  if (activityMarkBtn) {
    activityMarkBtn.addEventListener("click", function() {
      if (currentSort !== "activity") return;
      isActivityMarkMode = !isActivityMarkMode;
      if (isActivityMarkMode) {
        activityMarkBtn.textContent = "Confirm Delete";
        activityMarkBtn.style.background = "#e53e3e";
        renderPage();
      } else {
        /* Confirm Delete: remove checked items from historyList */
        var cards = grid.querySelectorAll(".bst-item-container");
        var urlsToDelete = [];
        cards.forEach(function(c) {
          if (c._selectChk && c._selectChk.checked && c.dataset.toolUrl) {
            urlsToDelete.push(c.dataset.toolUrl);
          }
        });
        if (urlsToDelete.length) {
          historyList = historyList.filter(function(h) {
            return urlsToDelete.indexOf(h.url) === -1;
          });
          localStorage.setItem("bst_history_list", JSON.stringify(historyList));
          updateBadges();
        }
        activityMarkBtn.textContent = "Mark";
        activityMarkBtn.style.background = "#319795";
        renderPage();
      }
    });
  }

  if (activityAllDelBtn) {
    activityAllDelBtn.addEventListener("click", function() {
      if (currentSort !== "activity") return;
      if (!historyList.length) { alert("Activity already empty."); return; }
      if (confirm("Delete all activity records?")) {
        historyList = [];
        localStorage.removeItem("bst_history_list");
        updateBadges();
        isActivityMarkMode = false;
        if (activityMarkBtn) {
          activityMarkBtn.textContent = "Mark";
          activityMarkBtn.style.background = "#319795";
        }
        renderPage();
      }
    });
  }


  /* INIT INITIALIZATION */
  if (!['home','saved','history','private','lock','category','apkstore','visit'].includes(initialView)) initialView = 'home';
  if (initialSearch) { searchQuery = initialSearch; searchInput.value = initialSearch; }
  applyDarkMode();
  applyTheme(currentThemeIdx);
  updateBadges();
  // Home state seed \u2013 APK open hone pe iske upar push hoga
  try {
    window.history.replaceState({ view: "home", bstApp: true }, "", buildAppUrl("home"));
  } catch (e) {}
  currentAppView = "home";
  if (initialView && initialView !== "home") {
    switchView(initialView);
  } else {
    switchView("home", true);
    try { renderPage(); } catch (e) {}
  }

  /* ===== Single-Back-To-Home Trap (Visit/APK -> Home cards on FIRST Back tap) ===== */
  var bstIframeTrapOn = false;

  function applyHomeCardsImmediately() {
    currentAppView = "home";
    try { document.body.classList.remove("visit-view-open"); } catch (_) {}
    try {
      var vv = document.getElementById("view-visit");
      if (vv) { vv.classList.remove("active"); vv.style.setProperty("display", "none", "important"); }
      var va = document.getElementById("view-apk-store");
      if (va) { va.classList.remove("active"); va.style.setProperty("display", "none", "important"); }
      var vh = document.getElementById("view-home");
      if (vh) { vh.classList.add("active"); vh.style.setProperty("display", "block", "important"); }
      var gr = document.getElementById("bst-grid");
      if (gr) { gr.style.display = ""; gr.style.gridTemplateColumns = ""; gr.style.gridTemplateRows = ""; }
      var vipA = document.querySelector(".bst-vip-actions");
      if (vipA) vipA.style.display = "";
      var dualB = document.querySelector(".bst-dual-bar");
      if (dualB) dualB.style.display = "";
      var mf = document.getElementById("main-footer");
      if (mf) mf.style.display = "block";
      try { renderPage(); } catch (_) {}
    } catch (_) {}
  }

  window.bstDisarmBackTrap = function () {
    bstIframeTrapOn = false;
    try {
      if (window.parent && window.parent !== window && typeof window.parent.bstClearAppTrap === "function") {
        window.parent.bstClearAppTrap();
      }
    } catch (e) {}
    try {
      var base = window.location.pathname + (window.location.search || "");
      window.history.replaceState({ view: "home", bstApp: true }, "", base);
    } catch (e2) {}
  };

  window.bstForceHome = function () {
    window._visitClosing = true;
    try {
      if (window._visitLoadTimer) { clearTimeout(window._visitLoadTimer); window._visitLoadTimer = null; }
      if (window._visitProgTimer) { clearInterval(window._visitProgTimer); window._visitProgTimer = null; }
      if (window._visitHideTimer) { clearTimeout(window._visitHideTimer); window._visitHideTimer = null; }
      var fb0 = document.getElementById("visit-iframe-fallback");
      if (fb0) fb0.style.display = "none";
      var po0 = document.getElementById("visit-progress-overlay");
      if (po0) po0.style.display = "none";
      try {
        var iframe = document.getElementById("visit-iframe");
        if (iframe) {
          iframe.onload = null;
          iframe.onerror = null;
          try { iframe.removeAttribute("srcdoc"); } catch (_) {}
          iframe.src = "about:blank";
        }
      } catch (e0) {}
      bstIframeTrapOn = false;
      try {
        if (window.parent && window.parent !== window && typeof window.parent.bstClearAppTrap === "function") {
          window.parent.bstClearAppTrap();
        }
      } catch (_) {}
      applyHomeCardsImmediately();
    } catch (err) {
      applyHomeCardsImmediately();
    }
  };

  window.addEventListener("message", function (e) {
    if (!e || !e.data) return;
    if (e.data.type === "bst-close-menu") {
      closeMenuOnly();
      if (currentAppView !== "home") applyHomeCardsImmediately();
      return;
    }
    if (e.data.type !== "bst-go-home") return;
    closeMenuOnly();
    window.bstForceHome();
  });

  var bstInnerBackCount = 0;
  var bstInnerBackTimer = null;

  window.addEventListener("popstate", function () {
    if (bstMenuTrapOn || (drawer && drawer.classList.contains("open"))) {
      closeMenuOnly();
      if (currentAppView !== "home") applyHomeCardsImmediately();
      return;
    }
    if (bstIframeTrapOn || currentAppView === "visit" || currentAppView === "apkstore") {
      bstInnerBackCount++;
      if (bstInnerBackCount < 2) {
        if (bstInnerBackTimer) clearTimeout(bstInnerBackTimer);
        bstInnerBackTimer = setTimeout(function () { bstInnerBackCount = 0; }, 2200);
        return;
      }
      bstInnerBackCount = 0;
      if (bstInnerBackTimer) { clearTimeout(bstInnerBackTimer); bstInnerBackTimer = null; }
      window.bstForceHome();
    }
  });

  window.bstArmBackTrap = function () {
    if (bstIframeTrapOn) return;
    bstIframeTrapOn = true;
    bstInnerBackCount = 0;
    try {
      var base = window.location.pathname + (window.location.search || "");
      window.history.pushState({ bstSubTrap: 1 }, "", base + "#visit1");
      window.history.pushState({ bstSubTrap: 2 }, "", base + "#visit2");
    } catch (e0) {}
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "bst-subview-open" }, "*");
      }
    } catch (e1) {}
  };

  try {
    var twListen = window.top || window.parent;
    if (twListen && twListen !== window && !twListen._bstApkTrapBound) {
      twListen._bstApkTrapBound = true;
      twListen.addEventListener("popstate", function () {
        if (bstIframeTrapOn || currentAppView === "visit" || currentAppView === "apkstore") {
          try { window.bstForceHome(); } catch (_) {}
        }
      });
    }
  } catch (eListen) {}

})();

/* ============================================================
   COMBINED SCRIPT PART
   ============================================================ */

/* ===== Article Language Switcher: Roman / Roman Hindi / Hindi / English / Urdu ===== */
(function() {
  var TITLE = {
    roman: "Techno israr app Store – Complete User Guide (2,500+ Words)",
    roman_hindi: "इसरार टूल जोन ऐप स्टोर – पूरा यूजर गाइड (2500+ शब्द)",
    hindi: "इसरार टूल जोन ऐप स्टोर – सम्पूर्ण उपयोगकर्ता मार्गदर्शिका (२५००+ शब्द)",
    english: "Techno israr app Store – Complete User Guide (2,500+ Words)",
    urdu: "اسرار ٹول زون ایپ اسٹور – مکمل یوزر گائیڈ (۲۵۰۰+ الفاظ)"
  };

  var CONTENT_ROMAN_HINDI = null; // filled below
  var CONTENT_HINDI = null;
  var CONTENT_ENGLISH = null;
  var CONTENT_URDU = null;

  CONTENT_ROMAN_HINDI = `
<p>डिजिटल टूल्स आज के टाइम में हर ब्लॉगर, स्टूडेंट, डेवलपर और कंटेंट क्रिएटर के लिए जरूरी हो गए हैं। कभी इमेज कंप्रेस करनी होती है, कभी SEO कीवर्ड ढूंढने होते हैं, कभी प्राइवेसी पॉलिसी बनानी होती है, कभी ऑफलाइन एक्सेस चाहिए होता है। अलग-अलग वेबसाइट्स पे घूमते-घूमते टाइम वेस्ट होता है और कई टूल्स पेड या कॉम्प्लिकेटेड होते हैं। <strong>इसरार टूल जोन ऐप स्टोर</strong> इसी प्रॉब्लम को सॉल्व करने के लिए बनाया गया है। ये एक पूरा ब्राउजर-बेस्ड हब है जहां 70+ फ्री ऑनलाइन टूल्स एक क्लीन मोबाइल-फर्स्ट इंटरफेस में मिलते हैं। आप टूल्स को ब्राउजर में यूज कर सकते हो, APK डाउनलोड करके ऑफलाइन एक्सेस ले सकते हो, प्राइवेट कार्ड्स बना सकते हो, हिस्ट्री मैनेज कर सकते हो, और थीम कस्टमाइज कर सकते हो — बिना साइनअप, बिना पेमेंट।</p>
<p>इस डिटेल्ड गाइड में हम समझेंगे कि इसरार टूल जोन ऐप स्टोर कैसे काम करता है, उसके सारे मेजर फीचर्स क्या हैं, कैसे टूल्स सर्च और सेव किए जाते हैं, प्राइवेट वॉल्ट और पैटर्न लॉक कैसे यूज होते हैं, APK डाउनलोड फ्लो क्या है, और डेली वर्कफ्लो कैसे बनाया जा सकता है।</p>
<img alt="Techno israr app Store" title="Techno israr app Store" src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgprLW33dTNbEdTbqK89rQLCvDKfvckJ2jPaU_XrbBmNWqbPLWb1O0KrtlpjvzkJt1oER4L254Y22NKrDK_zyoN4fD02eHYx7QOLAsDS3tklmFOCoCRCjFEvEZvvlYV2h_UdEBab_bYpUpFZFnMkpGUSmhbY7PnJVjxhldx4kSavMfLH8x_cXin497dPOY/s1008/114016.png" style="width:100%;max-width:960px;height:auto;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,0.3);margin:14px auto 18px;display:block;" />
<h3>1. इसरार टूल जोन ऐप स्टोर क्या है?</h3><hr />
<p>इसरार टूल जोन ऐप स्टोर एक फ्री टूल्स डायरेक्टरी और लॉन्चर है। हर टूल एक कार्ड के रूप में दिखता है — टाइटल, इमेज, व्यूज, ऑनलाइन/एक्टिव यूजर्स, विजिट और APK बटन के साथ। विजिट से वेब वर्जन, APK से ऑफलाइन वर्जन मिलता है। डार्क/लाइट मोड, मल्टीपल थीम्स, सर्च और सॉर्टिंग सपोर्ट है।</p>
<ul>
  <li><strong>70+ फ्री टूल्स:</strong> ब्लॉगर, SEO, HTML, इमेज, टेक्स्ट, स्टडी टूल्स एक जगह।</li>
  <li><strong>नो साइनअप / नो पेमेंट:</strong> डायरेक्ट ब्राउजर यूज + APK ऑफलाइन।</li>
  <li><strong>मोबाइल-फर्स्ट:</strong> कार्ड्स, सर्च, ड्रॉअर थंब-फ्रेंडली।</li>
  <li><strong>पर्सनल वॉल्ट:</strong> प्राइवेट कार्ड्स, पैटर्न लॉक, रिकवरी, बैकअप।</li>
</ul>
<blockquote><strong>टिप:</strong> पहले सर्च से काम ढूंढो, विजिट दबाओ, फिर सेव/APK ट्राई करो।</blockquote>
<h3>2. इंटरफेस और नेविगेशन</h3><hr />
<p>हेडर, VIP बटन, सर्च, सॉर्ट टैब्स (Recent/Top/Ranking/Activity), टूल्स ग्रिड और फुटर। साइड ड्रॉअर से Home, Saved, History, Private, Lock, Category। मोबाइल बैक बटन APK/Visit से Home कार्ड्स पे लाता है।</p>
<ul>
  <li><strong>सर्च:</strong> लाइव फिल्टर + सर्च हिस्ट्री।</li>
  <li><strong>सॉर्ट:</strong> Recent, Top, Ranking, Activity।</li>
  <li><strong>थीम:</strong> मल्टीपल कलर + Dark/Light सेव।</li>
</ul>
<h3>3. कार्ड्स, सेव्ड, हिस्ट्री</h3><hr />
<p>हर कार्ड पे Visit (वेब), APK (ऑफलाइन), Save। Saved में बुकमार्क, History में रिसेंट। Mark Delete / All Delete से मैनेजमेंट।</p>
<ul>
  <li><strong>Visit:</strong> इन-ऐप प्रीव्यू + Open Browser + URL Copy + Info।</li>
  <li><strong>APK:</strong> प्रोग्रेस बार के बाद रियल डाउनलोड लिंक।</li>
  <li><strong>Save/History:</strong> लोकलस्टोरेज में पर्सिस्टेंट।</li>
</ul>
<h3>4. प्राइवेट कार्ड्स और पैटर्न लॉक</h3><hr />
<p>कस्टम लिंक सेव करो (टाइटल + URL + इमेज)। रिकवरी, बैकअप JSON, इंपोर्ट। पैटर्न लॉक 3x3 से प्राइवेट डेटा सुरक्षित।</p>
<ul>
  <li><strong>प्राइवेट:</strong> Create, Recovery, Backup, Import, Activity log।</li>
  <li><strong>लॉक:</strong> पैटर्न सेट/अनलॉक, गलत पे शेक।</li>
</ul>
<h3>5. APK, विजिट, थीम, वर्कफ्लो</h3><hr />
<p>APK व्यू में डाउनलोड प्रोग्रेस, Share, Visit। Visit में iframe + fallback। थीम साइकल और डार्क मोड। डेली: Saved चेक → 2–3 टास्क → वीकली प्राइवेट/रिकवरी क्लीनअप।</p>
<blockquote><strong>लास्ट बात:</strong> रेगुलर यूज से ही टूल्स का असली फायदा मिलता है। सिस्टम सिंपल रखो।</blockquote>
<p style="margin-top:16px;"><strong>इसरार टूल जोन</strong> © 2024-2026. <a href="https://www.technoisrar.in/" target="_blank" rel="noopener noreferrer">www.technoisrar.in</a></p>
`;

  CONTENT_HINDI = `
<p>डिजिटल उपकरण आज के समय में प्रत्येक ब्लॉगर, छात्र, डेवलपर और सामग्री निर्माता के लिए आवश्यक हो गए हैं। कभी छवि संपीड़ित करनी होती है, कभी एसईओ कीवर्ड खोजने होते हैं, कभी गोपनीयता नीति बनानी होती है। <strong>इसरार टूल जोन ऐप स्टोर</strong> इसी समस्या के समाधान के लिए बनाया गया है। यहाँ ७०+ निःशुल्क ऑनलाइन उपकरण एक स्वच्छ मोबाइल-प्रथम इंटरफ़ेस में उपलब्ध हैं — बिना पंजीकरण, बिना भुगतान।</p>
<p>इस मार्गदर्शिका में हम समझेंगे कि ऐप स्टोर कैसे कार्य करता है, उपकरण कैसे खोजे और सहेजे जाते हैं, निजी तिजोरी व पैटर्न लॉक, एपीके डाउनलोड तथा दैनिक कार्यप्रवाह कैसे बनाया जाए।</p>
<img alt="Techno israr app Store" title="Techno israr app Store" src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgprLW33dTNbEdTbqK89rQLCvDKfvckJ2jPaU_XrbBmNWqbPLWb1O0KrtlpjvzkJt1oER4L254Y22NKrDK_zyoN4fD02eHYx7QOLAsDS3tklmFOCoCRCjFEvEZvvlYV2h_UdEBab_bYpUpFZFnMkpGUSmhbY7PnJVjxhldx4kSavMfLH8x_cXin497dPOY/s1008/114016.png" style="width:100%;max-width:960px;height:auto;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,0.3);margin:14px auto 18px;display:block;" />
<h3>१. इसरार टूल जोन ऐप स्टोर क्या है?</h3><hr />
<p>यह निःशुल्क उपकरणों की निर्देशिका और प्रक्षेपक है। प्रत्येक उपकरण कार्ड पर शीर्षक, छवि, आँकड़े, विज़िट और एपीके बटन के साथ दिखता है। विज़िट से वेब संस्करण, एपीके से ऑफ़लाइन संस्करण मिलता है। अंधकार/प्रकाश मोड तथा अनेक थीमें उपलब्ध हैं।</p>
<ul>
  <li><strong>७०+ निःशुल्क उपकरण:</strong> ब्लॉगर, एसईओ, छवि, पाठ, अध्ययन उपकरण एक स्थान पर।</li>
  <li><strong>बिना पंजीकरण:</strong> सीधे ब्राउज़र उपयोग + एपीके ऑफ़लाइन।</li>
  <li><strong>मोबाइल-अनुकूल:</strong> कार्ड, खोज, मेनू अंगूठे से सहज।</li>
  <li><strong>व्यक्तिगत तिजोरी:</strong> निजी कार्ड, पैटर्न लॉक, पुनर्प्राप्ति, बैकअप।</li>
</ul>
<blockquote><strong>सुझाव:</strong> पहले खोज से कार्य खोजें, विज़िट दबाएँ, फिर सहेजें या एपीके आज़माएँ।</blockquote>
<h3>२. इंटरफ़ेस और नेविगेशन</h3><hr />
<p>शीर्षक, वीआईपी बटन, खोज पट्टी, क्रम टैब, उपकरण जाल और पाद लेख। पार्श्व मेनू से होम, सहेजे, इतिहास, निजी, लॉक, श्रेणी। मोबाइल पीछे बटन एपीके/विज़िट से होम कार्ड पर लौटाता है।</p>
<ul>
  <li><strong>खोज:</strong> तात्कालिक छनन + खोज इतिहास।</li>
  <li><strong>क्रम:</strong> हालिया, शीर्ष, रैंकिंग, गतिविधि।</li>
  <li><strong>थीम:</strong> अनेक रंग + अंधकार/प्रकाश।</li>
</ul>
<h3>३. कार्ड, सहेजे, इतिहास</h3><hr />
<p>प्रत्येक कार्ड पर विज़िट, एपीके, सहेजें। सहेजे में बुकमार्क, इतिहास में हालिया। चिह्नित हटाएँ / सभी हटाएँ से प्रबंधन।</p>
<ul>
  <li><strong>विज़िट:</strong> ऐप के अंदर पूर्वावलोकन + ब्राउज़र खोलें + यूआरएल प्रतिलिपि।</li>
  <li><strong>एपीके:</strong> प्रगति के बाद वास्तविक डाउनलोड लिंक।</li>
  <li><strong>सहेजें/इतिहास:</strong> स्थानीय भंडारण में सुरक्षित।</li>
</ul>
<h3>४. निजी कार्ड और पैटर्न लॉक</h3><hr />
<p>अनुकूल लिंक सहेजें। पुनर्प्राप्ति, बैकअप जेएसओएन, आयात। पैटर्न लॉक से निजी डेटा सुरक्षित।</p>
<ul>
  <li><strong>निजी:</strong> निर्माण, पुनर्प्राप्ति, बैकअप, आयात।</li>
  <li><strong>लॉक:</strong> पैटर्न सेट/अनलॉक।</li>
</ul>
<h3>५. एपीके, विज़िट, थीम, कार्यप्रवाह</h3><hr />
<p>एपीके दृश्य में डाउनलोड प्रगति व साझा। विज़िट में iframe व वैकल्पिक संदेश। थीम चक्र व अंधकार मोड। दैनिक: सहेजे जाँच → कार्य पूर्ण → साप्ताहिक सफाई।</p>
<blockquote><strong>अंतिम बात:</strong> नियमित उपयोग से ही उपकरणों का वास्तविक लाभ मिलता है।</blockquote>
<p style="margin-top:16px;"><strong>इसरार टूल जोन</strong> © २०२४-२०२६। <a href="https://www.technoisrar.in/" target="_blank" rel="noopener noreferrer">www.technoisrar.in</a></p>
`;

  CONTENT_ENGLISH = `
<p>Digital tools have become essential for every blogger, student, developer and content creator. Sometimes you need to compress images, find SEO keywords, generate a privacy policy, or get offline access. Jumping between different websites wastes time, and many tools are paid or complicated. <strong>Techno israr app Store</strong> is built to solve this problem. It is a complete browser-based hub with 70+ free online tools in a clean mobile-first interface. You can use tools in the browser, download APKs for offline access, create private cards, manage history, and customize themes — with no signup and no payment.</p>
<p>This detailed guide explains how the App Store works, its major features, how to search and save tools, how Private Vault and Pattern Lock work, the APK download flow, and how to build a daily workflow. Whether you are a beginner or a regular user, this guide will help you get practical value.</p>
<img alt="Techno israr app Store" title="Techno israr app Store" src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgprLW33dTNbEdTbqK89rQLCvDKfvckJ2jPaU_XrbBmNWqbPLWb1O0KrtlpjvzkJt1oER4L254Y22NKrDK_zyoN4fD02eHYx7QOLAsDS3tklmFOCoCRCjFEvEZvvlYV2h_UdEBab_bYpUpFZFnMkpGUSmhbY7PnJVjxhldx4kSavMfLH8x_cXin497dPOY/s1008/114016.png" style="width:100%;max-width:960px;height:auto;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,0.3);margin:14px auto 18px;display:block;" />
<h3>1. What is Techno israr app Store?</h3><hr />
<p>It is a free tools directory and launcher. Every tool appears as a card with title, image, views, online/active users, Visit and APK buttons. Visit opens the web version; APK provides an offline installable version where available. The interface supports dark/light mode, multiple color themes, search and sorting.</p>
<ul>
  <li><strong>70+ free tools:</strong> Blogger, SEO, HTML, image, text, study and utility tools in one place.</li>
  <li><strong>No signup / no payment:</strong> Use directly in the browser; APK for offline.</li>
  <li><strong>Mobile-first:</strong> Cards, search and drawer are thumb-friendly.</li>
  <li><strong>Personal vault:</strong> Private cards, pattern lock, recovery and backup.</li>
</ul>
<blockquote><strong>Tip:</strong> First search for your task, press Visit, then Save or try the APK if needed.</blockquote>
<h3>2. Interface and Navigation</h3><hr />
<p>You get a header, VIP action buttons, search bar, sort tabs (Recent / Top / Ranking / Activity), tools grid and footer. The side drawer opens Home, Saved, History, Private Cards, Lock Vault and Category. On mobile, the hardware Back button returns from APK/Visit views to the Home cards instead of leaving the site.</p>
<ul>
  <li><strong>Search:</strong> Live filter plus search history.</li>
  <li><strong>Sort:</strong> Recent, Top, Ranking, Activity.</li>
  <li><strong>Theme:</strong> Multiple colors + Dark/Light preference saved.</li>
</ul>
<h3>3. Cards, Saved and History</h3><hr />
<p>Each card has Visit (web), APK (offline) and Save. Saved holds bookmarks; History keeps recently opened tools. Mark Delete and All Delete help you manage lists.</p>
<ul>
  <li><strong>Visit:</strong> In-app preview with Open Browser, URL Copy and Info.</li>
  <li><strong>APK:</strong> Progress bar, then the real download link.</li>
  <li><strong>Save/History:</strong> Persisted in localStorage.</li>
</ul>
<h3>4. Private Cards and Pattern Lock</h3><hr />
<p>Save custom links (title + URL + optional image). Recovery, JSON backup and import are available. Pattern Lock (3×3) protects private data on shared devices.</p>
<ul>
  <li><strong>Private:</strong> Create, Recovery, Backup, Import, activity log.</li>
  <li><strong>Lock:</strong> Set/unlock pattern; wrong pattern shows shake feedback.</li>
</ul>
<h3>5. APK, Visit, Theme and Workflow</h3><hr />
<p>APK view shows download progress and Share. Visit uses an iframe with a fallback message when embedding is blocked. Theme cycle and Dark Mode improve comfort. Daily habit: check Saved → finish 2–3 tasks → weekly private/recovery cleanup.</p>
<blockquote><strong>Final note:</strong> Tools only deliver real value with regular use. Keep your system simple and consistent.</blockquote>
<p style="margin-top:16px;"><strong>Israr Tool Zone</strong> © 2024-2026. <a href="https://www.technoisrar.in/" target="_blank" rel="noopener noreferrer">www.technoisrar.in</a></p>
`;

  CONTENT_URDU = `
<p>ڈیجیٹل ٹولز آج کے وقت میں ہر بلاگر، طالب علم، ڈویلپر اور کنٹینٹ کریئیٹر کے لیے ضروری ہو گئے ہیں۔ کبھی امیج کمپریس کرنی ہوتی ہے، کبھی SEO کی ورڈز تلاش کرنے ہوتے ہیں، کبھی پرائیویسی پالیسی بنانی ہوتی ہے، کبھی آف لائن رسائی چاہیے ہوتی ہے۔ الگ الگ ویب سائٹس پر گھومتے گھومتے وقت ضائع ہوتا ہے اور بہت سے ٹولز ادا شدہ یا پیچیدہ ہوتے ہیں۔ <strong>اسرار ٹول زون ایپ اسٹور</strong> اسی مسئلے کے حل کے لیے بنایا گیا ہے۔ یہ ایک مکمل براؤزر پر مبنی ہب ہے جہاں 70+ مفت آن لائن ٹولز ایک صاف موبائل فرسٹ انٹرفیس میں ملتے ہیں۔ آپ ٹولز براؤزر میں استعمال کر سکتے ہیں، APK ڈاؤن لوڈ کر کے آف لائن رسائی لے سکتے ہیں، پرائیویٹ کارڈز بنا سکتے ہیں، ہسٹری مینج کر سکتے ہیں اور تھیم حسب ضرورت بدل سکتے ہیں — بغیر سائن اپ، بغیر ادائیگی۔</p>
<p>اس تفصیلی گائیڈ میں ہم سمجھیں گے کہ ایپ اسٹور کیسے کام کرتا ہے، اس کی اہم خصوصیات کیا ہیں، ٹولز کیسے تلاش اور محفوظ کیے جاتے ہیں، پرائیویٹ والٹ اور پیٹرن لاک کیسے استعمال ہوتے ہیں، APK ڈاؤن لوڈ کا طریقہ کیا ہے، اور روزمرہ ورک فلو کیسے بنایا جا سکتا ہے۔</p>
<img alt="Techno israr app Store" title="Techno israr app Store" src="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgprLW33dTNbEdTbqK89rQLCvDKfvckJ2jPaU_XrbBmNWqbPLWb1O0KrtlpjvzkJt1oER4L254Y22NKrDK_zyoN4fD02eHYx7QOLAsDS3tklmFOCoCRCjFEvEZvvlYV2h_UdEBab_bYpUpFZFnMkpGUSmhbY7PnJVjxhldx4kSavMfLH8x_cXin497dPOY/s1008/114016.png" style="width:100%;max-width:960px;height:auto;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,0.3);margin:14px auto 18px;display:block;" />
<h3>۱. اسرار ٹول زون ایپ اسٹور کیا ہے؟</h3><hr />
<p>یہ مفت ٹولز کی ڈائریکٹری اور لانچر ہے۔ ہر ٹول ایک کارڈ کی شکل میں دکھتا ہے — عنوان، تصویر، ویوز، آن لائن/ایکٹو یوزرز، وزٹ اور APK بٹن کے ساتھ۔ وزٹ سے ویب ورژن، APK سے آف لائن ورژن ملتا ہے۔ ڈارک/لائٹ موڈ، متعدد تھیمز، سرچ اور سارٹنگ دستیاب ہیں۔</p>
<ul>
  <li><strong>70+ مفت ٹولز:</strong> بلاگر، SEO، HTML، امیج، ٹیکسٹ، اسٹڈی ٹولز ایک جگہ۔</li>
  <li><strong>بغیر سائن اپ / بغیر ادائیگی:</strong> براہ راست براؤزر استعمال + APK آف لائن۔</li>
  <li><strong>موبائل فرسٹ:</strong> کارڈز، سرچ، ڈراور انگوٹھے سے آسان۔</li>
  <li><strong>ذاتی والٹ:</strong> پرائیویٹ کارڈز، پیٹرن لاک، ریکوری، بیک اپ۔</li>
</ul>
<blockquote><strong>ٹپ:</strong> پہلے سرچ سے کام تلاش کریں، وزٹ دبائیں، پھر سیو یا APK آزمائیں۔</blockquote>
<h3>۲. انٹرفیس اور نیویگیشن</h3><hr />
<p>ہیڈر، VIP بٹنز، سرچ بار، سارٹ ٹیبز (Recent/Top/Ranking/Activity)، ٹولز گرڈ اور فوٹر۔ سائیڈ ڈراور سے Home، Saved، History، Private، Lock، Category۔ موبائل بیک بٹن APK/Visit سے Home کارڈز پر واپس لاتا ہے۔</p>
<ul>
  <li><strong>سرچ:</strong> لائیو فلٹر + سرچ ہسٹری۔</li>
  <li><strong>سارٹ:</strong> Recent، Top، Ranking، Activity۔</li>
  <li><strong>تھیم:</strong> متعدد رنگ + Dark/Light محفوظ۔</li>
</ul>
<h3>۳. کارڈز، سیوڈ، ہسٹری</h3><hr />
<p>ہر کارڈ پر Visit، APK، Save۔ Saved میں بُک مارکس، History میں حالیہ۔ Mark Delete / All Delete سے انتظام۔</p>
<ul>
  <li><strong>Visit:</strong> ان ایپ پریویو + Open Browser + URL Copy + Info۔</li>
  <li><strong>APK:</strong> پروگریس بار کے بعد اصل ڈاؤن لوڈ لنک۔</li>
  <li><strong>Save/History:</strong> لوکل اسٹوریج میں محفوظ۔</li>
</ul>
<h3>۴. پرائیویٹ کارڈز اور پیٹرن لاک</h3><hr />
<p>کسٹم لنکس محفوظ کریں۔ ریکوری، JSON بیک اپ، امپورٹ۔ پیٹرن لاک (3×3) پرائیویٹ ڈیٹا محفوظ رکھتا ہے۔</p>
<ul>
  <li><strong>پرائیویٹ:</strong> Create، Recovery، Backup، Import۔</li>
  <li><strong>لاک:</strong> پیٹرن سیٹ/ان لاک؛ غلط پر شیک۔</li>
</ul>
<h3>۵. APK، وزٹ، تھیم، ورک فلو</h3><hr />
<p>APK ویو میں ڈاؤن لوڈ پروگریس اور شیئر۔ Visit میں iframe اور فال بیک۔ تھیم سائیکل اور ڈارک موڈ۔ روزانہ: Saved چیک → 2–3 کام → ہفتہ وار صفائی۔</p>
<blockquote><strong>آخری بات:</strong> باقاعدہ استعمال سے ہی ٹولز کا حقیقی فائدہ ملتا ہے۔ نظام سادہ رکھیں۔</blockquote>
<p style="margin-top:16px;"><strong>اسرار ٹول زون</strong> © 2024-2026۔ <a href="https://www.technoisrar.in/" target="_blank" rel="noopener noreferrer">www.technoisrar.in</a></p>
`;

  var romanContent = null;
  var currentLang = "roman";

  function applyLang(lang) {
    var body = document.getElementById("vgArticleBody");
    var title = document.getElementById("vgArticleTitle");
    if (!body) return;

    if (romanContent === null) {
      romanContent = body.innerHTML;
    }

    currentLang = lang || "roman";
    if (currentLang === "roman") {
      body.innerHTML = romanContent;
      body.setAttribute("dir", "ltr");
      if (title) title.textContent = TITLE.roman;
    } else if (currentLang === "roman_hindi") {
      body.innerHTML = CONTENT_ROMAN_HINDI;
      body.setAttribute("dir", "ltr");
      if (title) title.textContent = TITLE.roman_hindi;
    } else if (currentLang === "hindi") {
      body.innerHTML = CONTENT_HINDI;
      body.setAttribute("dir", "ltr");
      if (title) title.textContent = TITLE.hindi;
    } else if (currentLang === "english") {
      body.innerHTML = CONTENT_ENGLISH;
      body.setAttribute("dir", "ltr");
      if (title) title.textContent = TITLE.english;
    } else if (currentLang === "urdu") {
      body.innerHTML = CONTENT_URDU;
      body.setAttribute("dir", "rtl");
      if (title) title.textContent = TITLE.urdu;
    }

    /* Stay in current scroll position on language change */
  }

  function goHomeRefresh() {
    try {
      if (typeof window.bstForceHome === "function") {
        window.bstForceHome();
        return;
      }
    } catch (e) {}
    try {
      if (typeof switchView === "function") {
        switchView("home");
        return;
      }
    } catch (e2) {}
    try {
      var home = document.getElementById("view-home");
      if (home) {
        document.querySelectorAll(".bst-subpage-container").forEach(function(v) {
          v.classList.remove("active");
        });
        home.classList.add("active");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        window.location.reload();
      }
    } catch (e3) {
      window.location.reload();
    }
  }

  function initLangDropdown() {
    var btn = document.getElementById("vgLangBtn");
    var list = document.getElementById("vgLangList");
    var dd = document.getElementById("vgLangDd");
    if (!btn || !list) return;

    var body = document.getElementById("vgArticleBody");
    if (body && romanContent === null) {
      romanContent = body.innerHTML;
    }

    btn.addEventListener("click", function(e) {
      e.stopPropagation();
      var open = list.classList.toggle("open");
      btn.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    list.querySelectorAll(".vg-lang-item").forEach(function(item) {
      item.addEventListener("click", function(e) {
        e.stopPropagation();
        list.querySelectorAll(".vg-lang-item").forEach(function(i) { i.classList.remove("active"); });
        item.classList.add("active");
        btn.textContent = item.textContent.trim();
        list.classList.remove("open");
        btn.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        applyLang(item.getAttribute("data-lang") || "roman");
      });
    });

    document.addEventListener("click", function(e) {
      if (dd && !dd.contains(e.target)) {
        list.classList.remove("open");
        btn.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function initHeaderRefresh() {
    function bind(el) {
      if (!el) return;
      el.addEventListener("click", function(e) {
        e.preventDefault();
        goHomeRefresh();
      });
      el.addEventListener("keydown", function(e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goHomeRefresh();
        }
      });
    }
    bind(document.getElementById("mainAppTitle"));
    bind(document.getElementById("mainAppSub"));
  }

  function boot() {
    initLangDropdown();
    initHeaderRefresh();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
