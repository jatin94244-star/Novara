import { AIError } from "./errors.js";
import { cleanLabel, isPlainObject, stripControlChars } from "../security.js";

export const SUPPORTED_MODES = [
  "tutor",
  "conversation",
  "grammar",
];

export const DEFAULT_LANGUAGE = "ja";

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_HISTORY_TURNS = 12;
export const MAX_HISTORY_CONTENT_LENGTH = 2000;
export const MAX_TOTAL_HISTORY_CHARS = 8000;

const VALID_LEVELS = new Set([
  "beginner",
  "elementary",
  "intermediate",
  "advanced",
]);

const VALID_TASKS = new Set([
  "chat",
  "summary",
  "challenge",
  "grammar_explain",
]);

const LANGUAGE_MAP = {
  ja: "ja",
  japanese: "ja",
  en: "en",
  english: "en",
  ko: "ko",
  korean: "ko",
  es: "es",
  spanish: "es",
  fr: "fr",
  french: "fr",
  de: "de",
  german: "de",
  zh: "zh",
  mandarin: "zh",
  "mandarin chinese": "zh",
  it: "it",
  italian: "it",
};

export function normalizeLanguage(language) {
  if (typeof language !== "string") {
    return DEFAULT_LANGUAGE;
  }

  const value = language.trim().toLowerCase();

  // Unknown values fall back to the default so they can never reach a prompt.
  return LANGUAGE_MAP[value] || DEFAULT_LANGUAGE;
}

function validateHistory(rawHistory, mode) {
  if (mode === "grammar") {
    return [];
  }

  if (rawHistory !== undefined && !Array.isArray(rawHistory)) {
    throw new AIError("VALIDATION", "History must be an array.", 400);
  }

  const items = Array.isArray(rawHistory)
    ? rawHistory.slice(-MAX_HISTORY_TURNS)
    : [];

  const validated = items.map((item) => {
    if (
      !isPlainObject(item) ||
      (item.role !== "user" && item.role !== "assistant") ||
      typeof item.content !== "string"
    ) {
      throw new AIError("VALIDATION", "Invalid history item.", 400);
    }

    const content = stripControlChars(item.content).trim();
    if (!content) {
      throw new AIError("VALIDATION", "Invalid history item.", 400);
    }
    if (content.length > MAX_HISTORY_CONTENT_LENGTH) {
      throw new AIError("VALIDATION", "History content is too long.", 400);
    }

    return {
      role: item.role,
      content,
    };
  });

  // Cap combined history size from the newest turn backwards to bound prompt tokens.
  const bounded = [];
  let totalChars = 0;
  for (let i = validated.length - 1; i >= 0; i -= 1) {
    const turn = validated[i];
    if (totalChars + turn.content.length > MAX_TOTAL_HISTORY_CHARS) break;
    bounded.unshift(turn);
    totalChars += turn.content.length;
  }

  return bounded;
}

function validateContext(rawContext) {
  if (!isPlainObject(rawContext)) {
    return {
      level: null,
      lessonId: null,
      expected: null,
      task: "chat",
      character: null,
      challengeCategory: null,
    };
  }

  const rawLevel =
    typeof rawContext.level === "string"
      ? rawContext.level.trim().toLowerCase()
      : "";

  const level = VALID_LEVELS.has(rawLevel) ? rawLevel : null;

  const lessonId =
    typeof rawContext.lessonId === "number" &&
    Number.isInteger(rawContext.lessonId) &&
    rawContext.lessonId > 0
      ? rawContext.lessonId
      : null;

  const expected = cleanLabel(rawContext.expected, 240);

  const rawTask =
    typeof rawContext.task === "string"
      ? rawContext.task.trim().toLowerCase()
      : "chat";
  const task = VALID_TASKS.has(rawTask) ? rawTask : "chat";

  const character = cleanLabel(rawContext.character, 60);
  const challengeCategory = cleanLabel(rawContext.challengeCategory, 40);

  return { level, lessonId, expected, task, character, challengeCategory };
}

export function validateRequest(body) {
  if (!isPlainObject(body)) {
    throw new AIError(
      "VALIDATION",
      "Request body is required.",
      400
    );
  }

  const mode =
    typeof body.mode === "string"
      ? body.mode.trim().toLowerCase()
      : "";

  if (mode === "pronunciation") {
    throw new AIError(
      "UNSUPPORTED",
      "Pronunciation mode is not supported yet.",
      400
    );
  }

  if (!SUPPORTED_MODES.includes(mode)) {
    throw new AIError(
      "VALIDATION",
      "Invalid AI mode.",
      400
    );
  }

  const message =
    typeof body.message === "string"
      ? stripControlChars(body.message).trim()
      : "";

  if (!message) {
    throw new AIError(
      "VALIDATION",
      "Message is required.",
      400
    );
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new AIError(
      "VALIDATION",
      `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
      400
    );
  }

  return {
    mode,
    language: normalizeLanguage(body.language),
    message,
    scenario: cleanLabel(body.scenario, 80),
    history: validateHistory(body.history, mode),
    context: validateContext(body.context),
  };
}