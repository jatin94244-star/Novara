import { SUPPORTED_MODES, MAX_HISTORY_TURNS, MAX_HISTORY_CONTENT_LENGTH, validateRequest } from "../lib/ai/contracts.js";
import { buildMessages } from "../lib/ai/prompts.js";
import { callCloudflareAI } from "../lib/ai/provider.js";
import { normalizeResponse } from "../lib/ai/normalize.js";
import { AIError } from "../lib/ai/errors.js";
import { guard, isPlainObject, clampText, stripControlChars } from "../lib/security.js";

function toLegacyHistory(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((i) => isPlainObject(i) && (i.role === "user" || i.role === "assistant") && typeof i.content === "string")
    .map((i) => ({
      role: i.role,
      content: clampText(stripControlChars(i.content).trim(), MAX_HISTORY_CONTENT_LENGTH),
    }))
    .filter((i) => i.content.length > 0)
    .slice(-MAX_HISTORY_TURNS);
}

function toLegacyPayload(data, mode) {
  const reply = data.reply || data.utterance || data.corrected || "";
  if (!reply.trim()) {
    return null;
  }

  return {
    reply,
    japanese: reply,
    english: data.explanation || data.translation || "",
    correction: data.correction ?? (mode === "grammar" && !data.correct ? data.corrected : null),
    tip: data.tip ?? null,
    score: typeof data.score === "number" ? data.score : null,
    followUp: data.followUp ?? null,
  };
}

export default async function handler(req, res) {
  if (guard(req, res)) return;

  try {
    if (req.body !== undefined && !isPlainObject(req.body)) {
      return res.status(400).json({ ok: false, code: "VALIDATION", error: "Request body must be a JSON object." });
    }
    const body = isPlainObject(req.body) ? req.body : {};

    const rawMode = typeof body.mode === "string" ? body.mode.trim().toLowerCase() : "";
    const mode = SUPPORTED_MODES.includes(rawMode) ? rawMode : "conversation";

    const request = validateRequest({
      mode,
      language: body.language || body.languageId || "ja",
      message: body.message,
      scenario: body.scenario || "general",
      history: toLegacyHistory(body.messages ?? body.history),
      context: body.context,
    });

    const messages = buildMessages(request);
    const providerResult = await callCloudflareAI(messages);
    const data = normalizeResponse(providerResult.data, request.mode, request.message);
    const payload = toLegacyPayload(data, request.mode);

    if (!payload) {
      return res.status(502).json({ ok: false, code: "PARSE", error: "AI returned an unusable response." });
    }
    return res.status(200).json({ ok: true, ...payload });
  } catch (error) {
    if (error instanceof AIError) {
      return res.status(error.status).json({ ok: false, code: error.code, error: error.message });
    }
    console.error("NOVARA /api/chat error:", error?.message || error);
    return res.status(500).json({ ok: false, code: "UPSTREAM", error: "AI request failed." });
  }
}
