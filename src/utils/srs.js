// SM-2 Spaced Repetition Scheduler for NOVARA Vocabulary
const DAY_MS = 24 * 60 * 60 * 1000;

export const SRS_RATINGS = [
  { quality: 0, label: "Again", hint: "Review soon", tone: "danger" },
  { quality: 3, label: "Hard", hint: "1 day", tone: "warning" },
  { quality: 4, label: "Good", hint: "Standard interval", tone: "accent" },
  { quality: 5, label: "Easy", hint: "Extended interval", tone: "success" },
];

export function createInitialCardState() {
  return {
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    lapses: 0,
    dueAt: 0,
    lastQuality: null,
    lastReviewedAt: null,
  };
}

export function rateSrsCard(prevCard, quality, now = Date.now()) {
  const card = { ...createInitialCardState(), ...(prevCard || {}) };
  const q = Math.max(0, Math.min(5, Math.round(Number(quality) || 0)));

  let repetitions = card.repetitions;
  let intervalDays = card.intervalDays;
  let lapses = card.lapses;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 0;
    lapses += 1;
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(intervalDays * card.easeFactor);
    }
    if (q === 3) {
      intervalDays = Math.max(1, Math.round(intervalDays * 0.8));
    } else if (q === 5) {
      intervalDays = Math.max(2, Math.round(intervalDays * 1.25));
    }
    repetitions += 1;
  }

  const efDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
  const easeFactor = Math.max(1.3, Number((card.easeFactor + efDelta).toFixed(2)));
  const dueAt = q < 3 ? now + 10 * 60 * 1000 : now + intervalDays * DAY_MS;

  return {
    repetitions,
    intervalDays,
    easeFactor,
    lapses,
    dueAt,
    lastQuality: q,
    lastReviewedAt: now,
  };
}

export function isCardDue(cardState, now = Date.now()) {
  if (!cardState || !cardState.dueAt) return true;
  return cardState.dueAt <= now;
}

export function formatNextReview(cardState, now = Date.now()) {
  if (!cardState || !cardState.lastReviewedAt) return "New";
  const diff = (cardState.dueAt || 0) - now;
  if (diff <= 0) return "Due now";
  const minutes = Math.round(diff / (60 * 1000));
  if (minutes < 60) return `In ${Math.max(1, minutes)}m`;
  const hours = Math.round(diff / (60 * 60 * 1000));
  if (hours < 24) return `In ${Math.max(1, hours)}h`;
  const days = Math.round(diff / DAY_MS);
  return `In ${days}d`;
}
