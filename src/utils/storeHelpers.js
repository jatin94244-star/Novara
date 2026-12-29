export function safeNonNegativeInt(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

export function safeString(value, max = 200) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export function sanitizeDictionaryPatch(existing, patch) {
  if (!existing || !patch || typeof patch !== "object" || Array.isArray(patch)) {
    return existing;
  }
  const cleanTerm =
    typeof patch.term === "string" && patch.term.trim()
      ? safeString(patch.term.trim(), 140)
      : existing.term;

  return {
    ...existing,
    term: cleanTerm,
    language:
      typeof patch.language === "string" && patch.language.trim()
        ? safeString(patch.language.trim(), 40)
        : existing.language,
    reading:
      typeof patch.reading === "string" ? safeString(patch.reading.trim(), 140) : existing.reading,
    meaning:
      typeof patch.meaning === "string" ? safeString(patch.meaning.trim(), 240) : existing.meaning,
    example:
      typeof patch.example === "string" ? safeString(patch.example.trim(), 300) : existing.example,
    notes: typeof patch.notes === "string" ? safeString(patch.notes.trim(), 400) : existing.notes,
    favourite: typeof patch.favourite === "boolean" ? patch.favourite : existing.favourite,
  };
}

export function migrateLegacyMasteredWords(rawByLang, rawMasteredWords, activeLanguage, fallbackList = [1]) {
  if (rawByLang && Object.keys(rawByLang).length > 0) {
    return rawByLang;
  }
  const out = {};
  if (Array.isArray(rawMasteredWords)) {
    const valid = [...new Set(rawMasteredWords.filter((id) => Number.isInteger(id) && id > 0))];
    out[activeLanguage || "Japanese"] = valid;
  } else {
    out.Japanese = [...fallbackList];
  }
  return out;
}

export function isAnalyticsEnabled(state) {
  return state?.settings?.trackAnalytics !== false;
}
