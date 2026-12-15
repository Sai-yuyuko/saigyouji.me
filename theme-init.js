// ============================================================================
// Synchronous Theme & Language Pre-initializer for saigyouji.me
// Runs in <head> before styles.css to prevent FOUC and wrong CJK font stacks.
// ============================================================================

(function () {
  var root = document.documentElement;
  if (!root) return;

  try {
    var savedTheme = localStorage.getItem("saigyouji-theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      root.setAttribute("data-theme", savedTheme);
    }
  } catch {
    // Ignore storage errors in sandboxed or restricted environments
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

  root.lang = lang === "zh" ? "zh-CN" : lang;
})();
