function normalizeOptionText(text) {
  return String(text || "")
    .trim()
    .replace(/^(?:option\s+)?[a-d][).:\-]\s*/i, "")
    .replace(/[.!?。！？]+$/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function resolveChallengePayload(data) {
  const rawOptions = Array.isArray(data?.examples) ? data.examples : [];
  const options = [];
  const seen = new Set();

  for (const item of rawOptions) {
    if (typeof item !== "string") continue;
    const clean = item.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    options.push(clean);
    if (options.length >= 4) break;
  }

  if (!data?.reply || options.length < 2) {
    return null;
  }

  const rawCorrection = typeof data?.correction === "string" ? data.correction.trim() : "";
  if (!rawCorrection) {
    return null;
  }

  const exact = options.find((opt) => opt === rawCorrection);
  if (exact) {
    return { options, answer: exact };
  }

  const normCorrection = normalizeOptionText(rawCorrection);
  const normalizedMatch = options.find((opt) => normalizeOptionText(opt) === normCorrection);
  if (normalizedMatch) {
    return { options, answer: normalizedMatch };
  }

  const letterMatch = rawCorrection.match(/^(?:option\s*)?([a-d])(?:[).:\s]|$)/i);
  if (letterMatch) {
    const idx = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
    if (options[idx]) {
      return { options, answer: options[idx] };
    }
  }

  return null;
}
