import "dotenv/config";
import express from "express";

import aiHandler from "./api/ai.js";
import chatHandler from "./api/chat.js";
import { applyCors, applySecurityHeaders } from "./lib/security.js";

// Local/dev server. In production on Vercel the files in /api run as serverless
// functions directly, so this file just mounts the same handlers.
const app = express();

app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);

// Apply security headers and CORS preflight before body parsing so error paths stay protected.
app.use((req, res, next) => {
  applySecurityHeaders(res);
  if (applyCors(req, res)) return;
  next();
});

app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.all("/api/ai", aiHandler);
app.all("/api/chat", chatHandler);

// Malformed JSON, oversized bodies, unknown routes: never leak internals.
app.use((req, res) => {
  res.status(404).json({ ok: false, code: "VALIDATION", error: "Not found." });
});

app.use((err, req, res, next) => {
  const status = err?.status === 413 ? 413 : err?.status === 400 ? 400 : 500;
  res.status(status).json({
    ok: false,
    code: status === 500 ? "UPSTREAM" : "VALIDATION",
    error: status === 413 ? "Request too large." : status === 400 ? "Invalid request body." : "Server error.",
  });
});

const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || "127.0.0.1"; // not exposed to your LAN by default

const server = app.listen(PORT, HOST, () => {
  console.log(`Novara API running on http://${HOST}:${PORT}`);
});

server.on("error", (err) => {
  if (err?.code === "EADDRINUSE") {
    console.error(`Novara API failed to start: http://${HOST}:${PORT} is already in use.`);
  } else {
    console.error("Novara API error:", err?.message || err);
  }
  process.exit(1);
});
