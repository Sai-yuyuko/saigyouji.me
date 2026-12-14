const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { Window } = require("happy-dom");
const { ASK_ERRORS, sessionStatus, requestAnswer } = require("../palette.js");

const source = fs.readFileSync(require.resolve("../palette.js"), "utf8");
const flush = () => new Promise(resolve => setImmediate(resolve));
const response = (status, data) => new Response(JSON.stringify(data), { status });
const active = () => ({ token: "fixture", remaining: 3, expiresAt: Date.now() + 600000 });

// Exercise the actual #ask dialog. External scripts, network and time are simulated.
function setup(t, { lang = "zh", session, online = true, send, loading = false } = {}) {
  const window = new Window({
    url: "https://example.test/#ask",
    settings: { disableJavaScriptFileLoading: true, disableCSSFileLoading: true }
  });
  t.after(() => window.happyDOM.abort());
  const { document, localStorage, sessionStorage, customElements, history } = window;
  let script;
  // Hold the script pending instead of letting the DOM library report a blocked load.
  document.head.appendChild = element => { script = element; return element; };
  localStorage.setItem("saigyouji-lang", lang);
  if (session) sessionStorage.setItem("saigyouji-ask-session", JSON.stringify(session));
  if (!loading) customElements.define("awmc-verify", class extends window.HTMLElement {});
  const timers = new Set();
  const calls = [];
  vm.runInNewContext(source, {
    window, document, localStorage, sessionStorage, customElements, history,
    navigator: { onLine: online }, AbortController: window.AbortController, TypeError,
    requestAnimationFrame: fn => fn(),
    setTimeout(fn, ms) {
      const timer = { fn, ms };
      timers.add(timer);
      return timer;
    },
    clearTimeout: timer => timers.delete(timer),
    fetch(url, options) {
      calls.push(url);
      return send(options);
    }
  });
  const el = selector => document.querySelector(selector);
  return {
    el, calls,
    async failScript() { script.onerror(); await flush(); },
    async submit() {
      el("#ask-input").value = "Example question";
      el("#ask-input").dispatchEvent(new window.Event("input"));
      el("#ask-send").click();
      await flush();
    },
    async advance(ms) {
      const timer = [...timers].find(item => item.ms === ms);
      assert.ok(timer, "missing timeout " + ms);
      timers.delete(timer);
      timer.fn();
      await flush();
    },
    async emit(type, detail = {}) {
      el("awmc-verify").dispatchEvent(new window.CustomEvent(type, { detail }));
      await flush();
    },
    checkExit() {
      assert.equal(el("#ask-stage-chat").hidden, false);
      assert.match(el("#ask-note a").href, /^mailto:/);
      const before = calls.length;
      const count = el("#ask-messages").children.length;
      el(".ask-faq-chip").click();
      assert.equal(el("#ask-messages").children.length, count + 2);
      assert.equal(calls.length, before);
    }
  };
}

test("assistant failure copy covers all languages and avoids raw service details", () => {
  for (const lang of ["en", "zh", "ja"]) {
    for (const state of ["verify", "failed", "refresh", "timeout", "daily", "exhausted", "expired", "unavailable", "offline"]) {
      const message = ASK_ERRORS[lang][state];
      assert.ok(message?.trim(), lang + " " + state);
      assert.doesNotMatch(message, /https?:|HTTP \d|TypeError|Gemini|stack/i);
    }
  }
});

for (const [name, send, state] of [
  ["daily quota", () => response(429, { error: "Daily assistant limit reached." }), "daily"],
  ["temporary provider rate limit", () => response(429, { error: "Assistant is rate-limited right now." }), "unavailable"],
  ["Worker failure", () => response(500, { error: "PRIVATE DIAGNOSTIC" }), "unavailable"],
  ["provider failure", () => response(502, { error: "PRIVATE DIAGNOSTIC" }), "unavailable"],
  ["verification backend down", () => response(503, { error: "Verification service unreachable." }), "verify"],
  ["malformed JSON", () => new Response("PRIVATE DIAGNOSTIC"), "unavailable"],
  ["empty answer", () => response(200, { answer: "   " }), "unavailable"],
  ["network error", () => { throw new TypeError("PRIVATE DIAGNOSTIC"); }, "offline"]
]) {
  test("chat handles " + name + " and keeps presets available", async t => {
    const page = setup(t, { session: active(), send });
    await page.submit();
    assert.equal(page.calls.length, 1);
    assert.ok(page.el("#ask-messages").textContent.includes(ASK_ERRORS.zh[state]));
    assert.ok(!page.el("#ask-messages").textContent.includes("PRIVATE DIAGNOSTIC"));
    assert.equal(page.el("#ask-input").value, "Example question");
    assert.equal(page.el("#ask-send").disabled, false);
    page.checkExit();
  });
}

test("18 second timeout aborts a pending request and restores the composer", async t => {
  const page = setup(t, { session: active(), send: ({ signal }) => new Promise((resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
  }) });
  await page.submit();
  assert.equal(page.el("#ask-send").disabled, true);
  await page.advance(18000);
  assert.ok(page.el("#ask-messages").textContent.includes(ASK_ERRORS.zh.timeout));
  assert.equal(page.el("#ask-send").disabled, false);
  page.checkExit();
});

test("offline visitors can use presets without submitting a request", async t => {
  const page = setup(t, { online: false, lang: "ja" });
  await page.submit();
  assert.equal(page.calls.length, 0);
  assert.ok(page.el("#ask-messages").textContent.includes(ASK_ERRORS.ja.offline));
  page.checkExit();
});

test("failed script load offers email and presets", async t => {
  const page = setup(t, { loading: true });
  await page.submit();
  await page.failScript();
  assert.ok(page.el("#ask-messages").textContent.includes(ASK_ERRORS.zh.verify));
  page.checkExit();
});

test("cold start can be cancelled without late errors", async t => {
  const page = setup(t, { loading: true });
  await page.submit();
  assert.match(page.el("#ask-verify-slot").textContent, /20/);
  page.el("#ask-verify-back").click();
  await page.advance(25000);
  assert.ok(!page.el("#ask-messages").textContent.includes(ASK_ERRORS.zh.verify));
  page.checkExit();
});

for (const loading of [true, false]) {
  test("verification timeout for " + (loading ? "script" : "widget"), async t => {
    const page = setup(t, { loading, lang: "en" });
    await page.submit();
    await page.advance(25000);
    assert.ok(page.el("#ask-messages").textContent.includes(ASK_ERRORS.en.verify));
    page.checkExit();
  });
}

test("wrong or expired challenge offers a new one, network failure returns to presets", async t => {
  const page = setup(t);
  await page.submit();
  for (const event of ["failed", "expired"]) {
    await page.emit(event, { message: "PRIVATE DIAGNOSTIC" });
    assert.equal(page.el("#ask-verify-hint").textContent, ASK_ERRORS.zh.failed);
    page.el("#ask-verify-slot button").click();
    await flush();
  }
  await page.emit("failed", { status: "network_error" });
  assert.ok(page.el("#ask-messages").textContent.includes(ASK_ERRORS.zh.verify));
  page.checkExit();
});

test("expiry and exhaustion are distinct at the exact deadline", async t => {
  assert.equal(sessionStatus({ ...active(), expiresAt: 123 }, 123), "expired");
  assert.equal(sessionStatus({ ...active(), remaining: 0 }), "exhausted");
  const page = setup(t, { session: { ...active(), expiresAt: 1 } });
  assert.equal(page.el("#ask-composer-meta").textContent, ASK_ERRORS.zh.expired);
  await page.submit();
  assert.equal(page.calls.length, 0);
  assert.equal(page.el("#ask-verify-hint").textContent, ASK_ERRORS.zh.expired);
  page.el("#ask-verify-back").click();
  page.checkExit();
});

test("successful verification sends one question and enables a follow-up", async t => {
  const page = setup(t, { send: () => response(200, {
    answer: "Example reply", sessionToken: "fixture", remaining: 4, expiresAt: Date.now() + 600000
  }) });
  await page.submit();
  await page.emit("loaded");
  await page.emit("verified", { passToken: "fixture" });
  assert.equal(page.calls.length, 1);
  assert.match(page.el("#ask-messages").textContent, /Example reply/);
  assert.match(page.el("#ask-session-badge").textContent, /4\/5/);
  await page.submit();
  assert.equal(page.calls.length, 2);
  page.checkExit();
});

test("closing the assistant aborts a pending question and clears the placeholder", async t => {
  let request;
  const page = setup(t, { session: active(), send: ({ signal }) => new Promise((resolve, reject) => {
    request = signal;
    signal.addEventListener("abort", () => reject(signal.reason));
  }) });
  const count = page.el("#ask-messages").children.length;
  await page.submit();
  page.el("#ask-close").click();
  await flush();
  assert.ok(request.aborted);
  assert.equal(page.el("#ask-messages").children.length, count + 1);
});

test("last answer stays visible and next question needs verification", async t => {
  const page = setup(t, { session: active(), send: () => response(200, { answer: "Hello!", remaining: 0 }) });
  await page.submit();
  assert.match(page.el("#ask-messages").textContent, /Hello!/);
  assert.equal(page.el("#ask-composer-meta").textContent, ASK_ERRORS.zh.exhausted);
  await page.submit();
  assert.equal(page.calls.length, 1);
  assert.equal(page.el("#ask-stage-verify").hidden, false);
});

test("a server rejection distinguishes a stale session from a failed challenge", async () => {
  const send = () => response(403, { requireVerify: true });
  for (const [auth, expected] of [[{ sessionToken: "fixture" }, "expired"], [{ passToken: "fixture" }, "failed"]]) {
    assert.deepEqual(await requestAnswer("Example", auth, { send }), { error: expected });
  }
});
