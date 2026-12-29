// Shared security helpers: headers, CORS allowlist, rate limiting, input cleaning.
// Zero dependencies so it works on Express and Vercel serverless alike.

const DEFAULT_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"];
const DEFAULT_MAX_BODY_BYTES = 16 * 1024;
const MAX_RATE_LIMIT_KEYS = 5000;

export function allowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS;
  if (!raw) return DEFAULT_ORIGINS;
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

export function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function applySecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
}

function isSameOriginRequest(req, origin) {
  if (!origin) return false;
  let parsedOrigin;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return false;
  }
  if (parsedOrigin.protocol !== "http:" && parsedOrigin.protocol !== "https:") {
    return false;
  }
  const trustProxy = Boolean(process.env.VERCEL) || process.env.TRUST_PROXY === "1";
  const forwardedHost =
    trustProxy && typeof req.headers?.["x-forwarded-host"] === "string"
      ? req.headers["x-forwarded-host"].split(",")[0].trim()
      : "";
  const reqHost =
    forwardedHost || (typeof req.headers?.host === "string" ? req.headers.host.trim() : "");
  if (!reqHost) return false;
  return parsedOrigin.host.toLowerCase() === reqHost.toLowerCase();
}

// Returns "preflight" when OPTIONS was handled, "forbidden" if untrusted cross-origin, or false.
export function applyCors(req, res) {
  const origin = req.headers?.origin;
  res.setHeader("Vary", "Origin");
  const isListed = Boolean(origin && allowedOrigins().includes(origin));
  const isSameOrigin = isSameOriginRequest(req, origin);

  if (isListed) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Max-Age", "600");
  }

  if (origin && !isListed && !isSameOrigin) {
    if (req.method === "OPTIONS") {
      res.status(403).end();
      return "preflight";
    }
    res.status(403).json({ ok: false, code: "FORBIDDEN", error: "Origin not allowed." });
    return "forbidden";
  }

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return "preflight";
  }
  return false;
}

export function payloadTooLarge(req, res, maxBytes = DEFAULT_MAX_BODY_BYTES) {
  const contentLength = Number(req.headers?.["content-length"]);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    res.status(413).json({ ok: false, code: "VALIDATION", error: "Request too large." });
    return true;
  }
  if (req.body !== undefined) {
    const serialized = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    if (typeof serialized === "string" && Buffer.byteLength(serialized, "utf8") > maxBytes) {
      res.status(413).json({ ok: false, code: "VALIDATION", error: "Request too large." });
      return true;
    }
  }
  return false;
}

// ---- Rate limiting (in-memory, per instance) ----
// LIMITATION: In Vercel serverless deployments, this in-memory Map is scoped to each warm
// function instance and resets on cold starts/redeploys. For strict distributed rate limits
// across serverless instances, replace with Upstash Redis / Vercel KV (see docs/backend-architecture-proposal.md).
const hits = new Map();

export function clientIp(req) {
  // Prefer platform-verified edge headers over spoofable leftmost X-Forwarded-For.
  if (process.env.VERCEL) {
    const vercelFwd = req.headers?.["x-vercel-forwarded-for"];
    if (typeof vercelFwd === "string" && vercelFwd.trim()) {
      return vercelFwd.split(",")[0].trim();
    }
    const realIp = req.headers?.["x-real-ip"];
    if (typeof realIp === "string" && realIp.trim()) {
      return realIp.trim();
    }
    return req.socket?.remoteAddress || "unknown";
  }

  if (process.env.TRUST_PROXY === "1") {
    if (typeof req.ip === "string" && req.ip.trim()) {
      return req.ip.trim();
    }
    const realIp = req.headers?.["x-real-ip"];
    if (typeof realIp === "string" && realIp.trim()) {
      return realIp.trim();
    }
    const fwd = req.headers?.["x-forwarded-for"];
    if (typeof fwd === "string" && fwd.trim()) {
      const parts = fwd.split(",").map((s) => s.trim()).filter(Boolean);
      if (parts.length > 0) return parts[parts.length - 1];
    }
  }

  return req.socket?.remoteAddress || "unknown";
}

export function rateLimited(req, res, {
  windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
  max = Number(process.env.RATE_LIMIT_MAX) || 20,
} = {}) {
  const safeWindowMs = Number.isFinite(windowMs) && windowMs >= 1000 ? windowMs : 60_000;
  const safeMax = Number.isFinite(max) && max >= 1 ? Math.floor(max) : 20;
  const now = Date.now();
  const key = clientIp(req);

  if (hits.size >= MAX_RATE_LIMIT_KEYS && !hits.has(key)) {
    for (const [k, v] of hits) {
      if (v.reset <= now) hits.delete(k);
    }
    while (hits.size >= MAX_RATE_LIMIT_KEYS) {
      const oldestKey = hits.keys().next().value;
      if (oldestKey === undefined) break;
      hits.delete(oldestKey);
    }
  }

  let entry = hits.get(key);
  if (!entry || entry.reset <= now) {
    entry = { count: 0, reset: now + safeWindowMs };
    hits.set(key, entry);
  }
  entry.count += 1;

  res.setHeader("X-RateLimit-Limit", String(safeMax));
  res.setHeader("X-RateLimit-Remaining", String(Math.max(0, safeMax - entry.count)));

  if (entry.count > safeMax) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil((entry.reset - now) / 1000))));
    res.status(429).json({ ok: false, code: "RATE_LIMIT", error: "Too many requests. Please slow down." });
    return true;
  }
  return false;
}

export function resetRateLimits() {
  hits.clear();
}

// Runs headers, CORS, method check, body size guard, and rate limit. Returns true if sent.
export function guard(req, res) {
  applySecurityHeaders(res);
  if (applyCors(req, res)) return true;
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, code: "VALIDATION", error: "Method not allowed. Use POST." });
    return true;
  }
  if (payloadTooLarge(req, res)) return true;
  return rateLimited(req, res);
}

// ---- Input cleaning ----
// Strips control chars/newlines so user text can't break out of a prompt line.
export function cleanLabel(value, max = 80) {
  if (typeof value !== "string") return null;
  const out = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  return out || null;
}

// Strips ASCII control characters while preserving tabs and newlines in learner messages.
export function stripControlChars(value) {
  return typeof value === "string"
    ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    : "";
}

export function clampText(value, max = 2000) {
  return typeof value === "string" ? value.slice(0, max) : "";
}
