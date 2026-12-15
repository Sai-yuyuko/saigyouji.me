// ============================================================================
// Synchronous Theme, Season & Language Pre-initializer for saigyouji.me
// Runs in <head> before styles.css to prevent FOUC and wrong CJK font stacks.
// ============================================================================

(function () {
  var root = document.documentElement;
  if (!root) return;

  function getAutoSeason(nowMs) {
    var ts = typeof nowMs === "number" && isFinite(nowMs) ? nowMs : Date.now();
    var jstMonth = new Date(ts + 9 * 3600000).getUTCMonth() + 1;
    if (jstMonth >= 3 && jstMonth <= 5) return "spring";
    if (jstMonth >= 6 && jstMonth <= 8) return "summer";
    if (jstMonth >= 9 && jstMonth <= 11) return "autumn";
    return "winter";
  }

  function getAutoTimePeriod(nowMs) {
    var ts = typeof nowMs === "number" && isFinite(nowMs) ? nowMs : Date.now();
    var jstHour = new Date(ts + 9 * 3600000).getUTCHours();
    if (jstHour >= 5 && jstHour < 8) return "dawn";
    if (jstHour >= 8 && jstHour < 16) return "day";
    if (jstHour >= 16 && jstHour < 18) return "dusk";
    if (jstHour >= 18 && jstHour < 23) return "night";
    return "midnight";
  }

  try {
    var savedTheme = localStorage.getItem("saigyouji-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      root.setAttribute("data-theme", savedTheme);
    }
  } catch {
    // Ignore storage errors in sandboxed or restricted environments
  }

  var savedSeason = null;
  try {
    savedSeason = localStorage.getItem("saigyouji-season");
  } catch {
    savedSeason = null;
  }

  if (
    savedSeason === "spring" ||
    savedSeason === "summer" ||
    savedSeason === "autumn" ||
    savedSeason === "winter"
  ) {
    root.setAttribute("data-season", savedSeason);
    root.setAttribute("data-season-mode", "manual");
  } else {
    root.setAttribute("data-season", getAutoSeason());
    root.setAttribute("data-season-mode", "auto");
  }

  var lang = "en";
  try {
    var param = new URLSearchParams(window.location.search).get("lang");
    if (param === "en" || param === "zh" || param === "ja") {
      lang = param;
    } else {
      var savedLang = null;
      try {
        savedLang = localStorage.getItem("saigyouji-lang");
      } catch {
        savedLang = null;
      }
      if (savedLang === "en" || savedLang === "zh" || savedLang === "ja") {
        lang = savedLang;
      } else {
        var navLang = String(navigator.language || "").toLowerCase();
        if (navLang.indexOf("zh") === 0) lang = "zh";
        else if (navLang.indexOf("ja") === 0) lang = "ja";
      }
    }
  } catch {
    lang = "en";
  }

  root.setAttribute("data-time", getAutoTimePeriod());
  root.lang = lang === "zh" ? "zh-CN" : lang;
})();
