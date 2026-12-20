(function () {
  const pages = ["/", "/index.html", "/kitchen.html", "/article-web-rhythm-sync.html", "/article-r2-photo-pipeline.html", "/article-torii-sunset.html", "/article-darkroom-photography.html"];
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { pages };
    return;
  }

  window.SaigyoujiPwa = { isOfflinePage: pathname => pages.includes(pathname) };
  if (location.protocol === "file:" || !navigator.serviceWorker) return;
  const worker = navigator.serviceWorker;
  const status = document.getElementById("offline-ready");
  if (status) {
    const updateStatus = () => { status.hidden = !worker.controller; };
    worker.addEventListener("controllerchange", updateStatus);
    updateStatus();
  }

  function register() {
    worker.register("/sw.js", { updateViaCache: "none" }).catch(() => {
      // Browsing online still works when service workers are blocked or installation fails.
    });
  }

  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
})();
