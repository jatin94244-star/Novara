import { AIError } from "./errors.js";
import { clampText } from "../security.js";

function extractText(providerData) {
  const response = providerData?.result?.response;

  if (response && typeof response === "object" && !Array.isArray(response)) {
    return response;
  }

  if (typeof response === "string") {
    return response.trim();
  }

  const content = providerData?.result?.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content.trim();
  }

  return null;
}

function extractBalancedJSONObject(text) {
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }

    if (ch === "\"") {
      inString = true;
      continue;
    }

    if (ch === "{") {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === "}") {
      if (depth > 0) {
        depth -= 1;
        if (depth === 0 && start !== -1) {
          const candidate = text.slice(start, i + 1);
          try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              return parsed;
            }
          } catch {
            // Continue scanning remaining balanced blocks
          }
          start = -1;
        }
      }
    }
  }

  return null;
}

function parseJSON(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value;
  }

  if (typeof value !== "string") {
    return null;
  }

  const cleaned = value
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fall through to balanced JSON object extraction
  }

  const fenceMatch = value.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    const fromFence = extractBalancedJSONObject(fenceMatch[1].trim());
    if (fromFence) return fromFence;
  }

  return extractBalancedJSONObject(cleaned);
}

function safeStr(value, max = 2000) {
  if (typeof value !== "string") return "";
  return clampText(value.trim(), max);
}

function optionalStr(value, max = 2000) {
  const cleaned = safeStr(value, max);
  if (!cleaned || cleaned.toLowerCase() === "null") return null;
  return cleaned;
}

function safeScore(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function safeStringArray(value, maxItems = 8, maxLen = 300) {
  if (!Array.isArray(value)) return [];
  const items = [];
  for (const entry of value) {
    if (items.length >= maxItems) break;
    if (typeof entry === "string") {
      const text = safeStr(entry, maxLen);
      if (text) items.push(text);
    } else if (entry && typeof entry === "object") {
      const candidate = entry.text ?? entry.example ?? entry.jp ?? entry.message ?? entry.issue;
      if (typeof candidate === "string") {
        const text = safeStr(candidate, maxLen);
        if (text) items.push(text);
      }
    }
  }
  return items;
}

function safeVocabNote(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const term = safeStr(value.term, 120);
  if (!term) return null;
  return {
    term,
    reading: safeStr(value.reading, 120),
    meaning: safeStr(value.meaning, 200),
  };
}

export function normalizeResponse(providerData, mode, originalMessage) {
  const raw = extractText(providerData);

  if (!raw) {
    throw new AIError("PARSE", "AI returned no usable response.", 502);
  }

  const parsed = parseJSON(raw);

  if (!parsed) {
    throw new AIError("PARSE", "AI returned an unusable response.", 502);
  }

  if (mode === "tutor") {
    const reply = safeStr(parsed.reply);
    const explanation = safeStr(parsed.explanation);
    if (!reply && !explanation) {
      throw new AIError("PARSE", "AI returned an incomplete tutor response.", 502);
    }
    const followUp = optionalStr(parsed.followUp) || optionalStr(parsed.practiceQuestion);
    return {
      reply,
      explanation,
      correction: optionalStr(parsed.correction),
      commonMistake: optionalStr(parsed.commonMistake),
      tip: optionalStr(parsed.tip),
      followUp,
      practiceQuestion: followUp,
      examples: safeStringArray(parsed.examples),
      vocabularyNote: safeVocabNote(parsed.vocabularyNote),
    };
  }

  if (mode === "conversation") {
    const utterance = safeStr(parsed.utterance) || safeStr(parsed.reply);
    if (!utterance) {
      throw new AIError("PARSE", "AI returned an empty roleplay response.", 502);
    }
    return {
      utterance,
      translation: safeStr(parsed.translation) || safeStr(parsed.english),
      correction: optionalStr(parsed.correction),
      tip: optionalStr(parsed.tip),
      followUp: optionalStr(parsed.followUp),
      score: safeScore(parsed.score),
      vocabularySuggestions: safeStringArray(parsed.vocabularySuggestions, 4, 100),
    };
  }

  const original = safeStr(parsed.original) || clampText(String(originalMessage || ""), 2000);
  const corrected = safeStr(parsed.corrected) || original;
  const explanation = safeStr(parsed.explanation);
  const translation = safeStr(parsed.translation);
  if (!corrected && !explanation) {
    throw new AIError("PARSE", "AI returned an incomplete grammar analysis.", 502);
  }

  return {
    original,
    corrected,
    correct:
      typeof parsed.correct === "boolean"
        ? parsed.correct
        : corrected.trim() === original.trim(),
    explanation,
    translation,
    score: safeScore(parsed.score),
    issues: safeStringArray(parsed.issues),
  };
}