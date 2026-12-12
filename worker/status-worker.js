// ============================================================================
// Cloudflare Worker: Lightweight Live Status API for saigyouji.me
//
// Required bindings in Cloudflare Dashboard (Settings -> Variables & Bindings):
//   1. KV Namespace binding:  STATUS_KV
//   2. Encrypted Secret:      STATUS_TOKEN   (your private password for POST)
//
// Zero secrets are stored in this file — safe to commit to a public GitHub repo.
// ============================================================================

const ALLOWED_PRESETS = new Set([
  "coffee",
  "cooking",
  "vrchat",
  "rhythm",
  "coding",
  "clear"
]);

const ALLOWED_ORIGINS = new Set([
  "https://saigyouji.me",
  "https://www.saigyouji.me",
  "http://localhost",
  "http://127.0.0.1"
]);

const KV_KEY = "current_status";
const DEFAULT_TTL_MINUTES = 90;
const MIN_TTL_MINUTES = 5;
const MAX_TTL_MINUTES = 720; // 12 hours

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowOrigin =
    ALLOWED_ORIGINS.has(origin) || origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:")
      ? origin
      : "https://saigyouji.me";

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}

function jsonResponse(data, status, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request);

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname !== "/status" && url.pathname !== "/") {
      return jsonResponse({ error: "Not found" }, 404, cors);
    }

    // GET /status — Public read with 60s edge/browser caching
    if (request.method === "GET") {
      const raw = await env.STATUS_KV.get(KV_KEY);
      if (!raw) {
        return jsonResponse(
          { active: false, preset: null, updatedAt: null },
          200,
          { ...cors, "Cache-Control": "public, max-age=60" }
        );
      }

      try {
        const parsed = JSON.parse(raw);
        return jsonResponse(
          { active: true, preset: parsed.preset, updatedAt: parsed.updatedAt },
          200,
          { ...cors, "Cache-Control": "public, max-age=60" }
        );
      } catch {
        return jsonResponse(
          { active: false, preset: null, updatedAt: null },
          200,
          { ...cors, "Cache-Control": "public, max-age=60" }
        );
      }
    }

    // POST /status — Authenticated status update (Shortcuts / local script)
    if (request.method === "POST") {
      const authHeader = request.headers.get("Authorization") || "";
      const expected = env.STATUS_TOKEN ? `Bearer ${env.STATUS_TOKEN}` : "";

      if (!expected || authHeader !== expected) {
        return jsonResponse({ error: "Unauthorized" }, 401, cors);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: "Invalid JSON body" }, 400, cors);
      }

      const preset = typeof body.preset === "string" ? body.preset.trim().toLowerCase() : "";
      if (!ALLOWED_PRESETS.has(preset)) {
        return jsonResponse(
          { error: "Invalid preset", allowed: Array.from(ALLOWED_PRESETS) },
          400,
          cors
        );
      }

      // Stealth / Clear mode: delete status immediately
      if (preset === "clear") {
        await env.STATUS_KV.delete(KV_KEY);
        return jsonResponse({ ok: true, active: false, preset: null }, 200, cors);
      }

      const rawMinutes = Number(body.ttlMinutes);
      const ttlMinutes = Number.isFinite(rawMinutes)
        ? Math.min(MAX_TTL_MINUTES, Math.max(MIN_TTL_MINUTES, Math.round(rawMinutes)))
        : DEFAULT_TTL_MINUTES;

      const payload = {
        preset,
        updatedAt: new Date().toISOString()
      };

      await env.STATUS_KV.put(KV_KEY, JSON.stringify(payload), {
        expirationTtl: ttlMinutes * 60
      });

      return jsonResponse(
        { ok: true, active: true, preset, ttlMinutes, updatedAt: payload.updatedAt },
        200,
        cors
      );
    }

    return jsonResponse({ error: "Method not allowed" }, 405, cors);
  }
};
