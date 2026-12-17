const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");
const release = require("../assets/offline-release.json");

const root = path.resolve(__dirname, "..");
const origin = "https://saigyouji.me";
const read = file => fs.readFileSync(path.join(root, file));

function cacheStorage() {
  const stores = new Map();
  return {
    keys: async () => [...stores.keys()],
    delete: async name => stores.delete(name),
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        put: async (url, response) => { store.set(url, response.clone()); },
        match: async url => store.get(url)?.clone()
      };
    }
  };
}

function mount(caches, manifest = release) {
  const handlers = new Map();
  const requests = [];
  const state = { online: true, corrupt: null, claimed: false };
  const context = vm.createContext({
    caches, URL, Response, TextEncoder, Uint8Array, crypto: webcrypto,
    self: {
      location: { origin },
      addEventListener: (event, listener) => handlers.set(event, listener),
      clients: { claim: async () => { state.claimed = true; } }
    },
    fetch: async input => {
      if (!state.online) throw new TypeError("network unavailable");
      const url = new URL(typeof input === "string" ? input : input.url);
      requests.push(url.pathname + url.search);
      if (url.pathname === state.corrupt) return new Response("different release");
      const file = decodeURIComponent(url.pathname.slice(1)) || "index.html";
      const location = path.join(root, file);
      return fs.existsSync(location) ? new Response(fs.readFileSync(location)) : new Response(null, { status: 404 });
    }
  });
  context.importScripts = url => {
    assert.equal(url, `/pwa-worker.js?v=${release.version}`);
    vm.runInContext(read("pwa-worker.js").toString(), context);
  };
  if (manifest === release) vm.runInContext(read("sw.js").toString(), context);
  else {
    vm.runInContext(read("pwa-worker.js").toString(), context);
    context.pendingRelease = manifest;
    vm.runInContext("startOfflineWorker(pendingRelease)", context);
  }
  function lifecycle(event) {
    let completion;
    handlers.get(event)({ waitUntil(promise) { completion = promise; } });
    return completion;
  }
  function request(url, mode = "navigate", method = "GET") {
    let response;
    handlers.get("fetch")({
      request: { url: new URL(url, origin).href, mode, method, headers: new Headers() },
      respondWith(promise) { response = promise; }
    });
    return response;
  }
  return { lifecycle, request, requests, state };
}

test("the install entry registers the root worker and marks readiness only after control", async () => {
  const pageEvents = new EventTarget();
  const worker = new EventTarget();
  const status = { hidden: true };
  const registrations = [];
  worker.controller = null;
  worker.register = async (url, options) => registrations.push([url, options.updateViaCache]);
  vm.runInNewContext(read("pwa.js").toString(), {
    window: pageEvents, location: { protocol: "https:" }, navigator: { serviceWorker: worker },
    document: { readyState: "loading", getElementById: id => id === "offline-ready" ? status : null }
  });
  assert.deepEqual(registrations, []);
  pageEvents.dispatchEvent(new Event("load"));
  assert.deepEqual(registrations, [["/sw.js", "none"]]);
  assert.ok(status.hidden);
  worker.controller = {};
  worker.dispatchEvent(new Event("controllerchange"));
  assert.equal(status.hidden, false);
});

test("the published worker precaches verified files and only serves offline routes and exact asset versions", async () => {
  const worker = mount(cacheStorage());
  await worker.lifecycle("install");
  assert.equal(worker.requests.length, release.precache.length);
  await worker.lifecycle("activate");
  assert.ok(worker.state.claimed);
  worker.state.online = false;

  for (const page of release.pages) {
    const response = await worker.request(`${page}?lang=zh#main-content`);
    assert.equal((await response.text()).replace(/\r\n/g, "\n"),
      read(page.slice(1) || "index.html").toString().replace(/\r\n/g, "\n"));
  }
  assert.ok(Array.isArray(await (await worker.request(release.searchIndex, "cors")).json()));
  assert.match(await (await worker.request("/travel.html?lang=zh")).text(), /这个页面需要联网/);
  assert.equal(worker.request("/assets/search-index.json?v=old", "cors"), undefined);
  assert.equal(worker.request("/assets/bgm.m4a", "no-cors"), undefined);
  assert.equal(worker.request("https://img.saigyouji.me/travel/tokyo/tokyo-01.webp", "no-cors"), undefined);
  assert.equal(worker.request("/", "cors", "POST"), undefined);
});

test("a failed update preserves the active offline cache, and activation removes only older site caches", async () => {
  const caches = cacheStorage();
  const old = mount(caches);
  await old.lifecycle("install");
  await old.lifecycle("activate");
  await caches.open("another-app");
  const candidate = { ...release, cacheName: "saigyouji-test-candidate" };
  const next = mount(caches, candidate);
  next.state.corrupt = "/index.html";
  await assert.rejects(next.lifecycle("install"), /release checksum mismatch/);
  assert.deepEqual(await caches.keys(), [release.cacheName, "another-app"]);
  old.state.online = false;
  assert.equal((await old.request("/kitchen.html")).status, 200);

  next.state.corrupt = null;
  await next.lifecycle("install");
  assert.ok((await caches.keys()).includes(release.cacheName));
  await next.lifecycle("activate");
  assert.deepEqual(await caches.keys(), ["another-app", candidate.cacheName]);
});
