import { getLanguageMeta } from "../data/curriculum";

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speakText(text, languageName, rate = 0.9) {
  if (!canSpeak() || !text) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text));
    const meta = getLanguageMeta(languageName);
    utterance.lang = meta.speechLang;
    utterance.rate = typeof rate === "number" && Number.isFinite(rate) ? rate : 0.9;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
