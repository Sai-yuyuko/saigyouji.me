/* Loaded by the generated /sw.js, which supplies the precache release. */
function startOfflineWorker(release) {
  const cacheName = release.cacheName;
  const pages = new Set(release.pages);
  const assets = new Set(release.precache);

  self.addEventListener("install", event => {
    event.waitUntil((async () => {
      // Fetch and verify the entire release before exposing any of it from this worker.
      const cache = await caches.open(cacheName);
      try {
        for (let i = 0; i < release.precache.length; i += 6) {
          const batch = release.precache.slice(i, i + 6);
          const results = await Promise.allSettled(batch.map(async path => {
            const url = new URL(path, self.location.origin).href;
            const response = await fetch(url, { cache: "reload", credentials: "omit" });
            if (!response.ok) throw new Error(`Precache ${path}: HTTP ${response.status}`);
            const text = /\.(?:html|js|css|json|webmanifest|svg)(?:\?|$)/.test(path) || path === "/";
            // Git checkouts may use CRLF in local previews, while production serves LF.
            const bytes = text
              ? new TextEncoder().encode((await response.clone().text()).replace(/\r\n/g, "\n"))
              : await response.clone().arrayBuffer();
            const digest = await crypto.subtle.digest("SHA-256", bytes);
            const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
            if (hash !== release.revisions[path]) throw new Error(`Precache ${path}: release checksum mismatch`);
            await cache.put(url, response);
          }));
          const failed = results.find(result => result.status === "rejected");
          if (failed) throw failed.reason;
        }
      } catch (error) {
        await caches.delete(cacheName);
        throw error;
      }
    })());
    // Let the browser wait for clients of the previous release to close before activating.
  });

  self.addEventListener("activate", event => {
    event.waitUntil((async () => {
      const names = await caches.keys();
      await Promise.all(names.filter(name => name.startsWith("saigyouji-") && name !== cacheName)
        .map(name => caches.delete(name)));
      await self.clients.claim();
    })());
  });

  self.addEventListener("fetch", event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;
    const cacheKey = url.pathname + url.search;
    if (request.mode === "navigate") {
      event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        if (pages.has(url.pathname)) {
          const page = await cache.match(new URL(url.pathname, self.location.origin).href);
          if (page) return page;
        }
        try {
          return await fetch(request);
        } catch {
          return await cache.match(new URL("/offline.html", self.location.origin).href) || Response.error();
        }
      })());
    } else if (assets.has(cacheKey)) {
      event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        return await cache.match(request.url) || fetch(request);
      })());
    }
  });
}
