import { CURRICULUM_LESSONS, GRAMMAR_TOPICS, VOCABULARY_DECKS } from "../data/curriculum";

export function computeLevel(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const level = Math.floor(safeXp / 100) + 1;
  const currentLevelXP = safeXp % 100;
  const nextLevelXP = 100;
  const percentage = Math.min(100, Math.round((currentLevelXP / nextLevelXP) * 100));
  return { level, currentLevelXP, nextLevelXP, percentage };
}

export function getWeeklyChartData(weeklyActivity = {}) {
  const days = [];
  const formatter = new Intl.DateTimeFormat("en-US", { weekday: "short" });
  const now = new Date();
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const entry = weeklyActivity?.[key] || { xp: 0, sessions: 0 };
    days.push({
      key,
      day: formatter.format(d),
      xp: entry.xp || 0,
      sessions: entry.sessions || 0,
      isToday: offset === 0,
    });
  }
  return days;
}

export function computeLanguageStats(state, languageName) {
  const lang = languageName || state?.activeLanguage || "Japanese";
  const lessons = CURRICULUM_LESSONS[lang] || CURRICULUM_LESSONS.Japanese;
  const grammar = GRAMMAR_TOPICS[lang] || GRAMMAR_TOPICS.Japanese;
  const vocab = VOCABULARY_DECKS[lang] || VOCABULARY_DECKS.Japanese;

  const progress = state?.languageProgress?.[lang] || {
    completedLessons: lang === "Japanese" ? [1] : [],
    currentLesson: lang === "Japanese" ? 2 : 1,
  };
  const completedLessons = Array.isArray(progress.completedLessons) ? progress.completedLessons : [];
  const masteredVocab = Array.isArray(state?.masteredWordsByLang?.[lang])
    ? state.masteredWordsByLang[lang]
    : lang === state?.activeLanguage && Array.isArray(state?.masteredWords)
    ? state.masteredWords
    : [];
  const completedGrammar = Array.isArray(state?.completedGrammarByLang?.[lang])
    ? state.completedGrammarByLang[lang]
    : [];

  const lessonPct = lessons.length ? Math.round((completedLessons.length / lessons.length) * 100) : 0;
  const vocabPct = vocab.length ? Math.round((masteredVocab.length / vocab.length) * 100) : 0;
  const grammarPct = grammar.length ? Math.round((completedGrammar.length / grammar.length) * 100) : 0;
  const overallPct = Math.round((lessonPct * 0.5 + vocabPct * 0.25 + grammarPct * 0.25));

  const highestCompleted = completedLessons.length ? Math.max(...completedLessons) : 0;
  const recommendedLessonId = Math.min(
    lessons.length,
    Math.max(progress.currentLesson || 1, highestCompleted + 1)
  );
  const recommendedLesson =
    lessons.find((l) => l.id === recommendedLessonId) || lessons[0];

  return {
    lessons,
    grammar,
    vocab,
    completedLessons,
    masteredVocab,
    completedGrammar,
    lessonPct,
    vocabPct,
    grammarPct,
    overallPct,
    recommendedLesson,
  };
}

export function computeAchievements(state) {
  const totalLessons = Object.values(state?.languageProgress || {}).reduce(
    (sum, p) => sum + (Array.isArray(p?.completedLessons) ? p.completedLessons.length : 0),
    0
  );
  const totalWords = Object.values(state?.masteredWordsByLang || {}).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0
  );
  const totalGrammar = Object.values(state?.completedGrammarByLang || {}).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0
  );
  const xp = state?.xp || 0;
  const streak = state?.streak || 0;
  const langs = (state?.selectedLanguages || []).length;

  const speakingCount = Array.isArray(state?.speakingHistory) ? state.speakingHistory.length : 0;
  const listeningCount = Array.isArray(state?.listeningHistory) ? state.listeningHistory.length : 0;
  const challengeCount = Array.isArray(state?.dailyChallenges?.history)
    ? state.dailyChallenges.history.length
    : 0;
  const dictCount = Array.isArray(state?.personalDictionary) ? state.personalDictionary.length : 0;

  return [
    {
      id: "first-step",
      title: "First Milestone",
      description: "Complete your first structured lesson.",
      unlocked: totalLessons >= 1,
      progress: `${Math.min(totalLessons, 1)}/1 lesson`,
    },
    {
      id: "streak-7",
      title: "7-Day Consistency",
      description: "Maintain a 7-day learning streak.",
      unlocked: streak >= 7,
      progress: `${Math.min(streak, 7)}/7 days`,
    },
    {
      id: "xp-250",
      title: "Momentum Builder",
      description: "Earn 250 total XP across activities.",
      unlocked: xp >= 250,
      progress: `${Math.min(xp, 250)}/250 XP`,
    },
    {
      id: "vocab-5",
      title: "Lexicon Collector",
      description: "Master 5 vocabulary cards.",
      unlocked: totalWords >= 5,
      progress: `${Math.min(totalWords, 5)}/5 words`,
    },
    {
      id: "grammar-3",
      title: "Grammar Architect",
      description: "Study 3 core grammar topics.",
      unlocked: totalGrammar >= 3,
      progress: `${Math.min(totalGrammar, 3)}/3 topics`,
    },
    {
      id: "polyglot",
      title: "Multi-Language Explorer",
      description: "Add 2 or more languages to your workspace.",
      unlocked: langs >= 2,
      progress: `${Math.min(langs, 2)}/2 languages`,
    },
    {
      id: "voice-ready",
      title: "Active Speaker",
      description: "Log 3 pronunciation or listening practice sessions.",
      unlocked: speakingCount + listeningCount >= 3,
      progress: `${Math.min(speakingCount + listeningCount, 3)}/3 sessions`,
    },
    {
      id: "challenger",
      title: "Daily Challenger",
      description: "Complete 3 AI Daily Challenges.",
      unlocked: challengeCount >= 3,
      progress: `${Math.min(challengeCount, 3)}/3 challenges`,
    },
    {
      id: "curator",
      title: "Word Curator",
      description: "Save 5 words to your Personal Dictionary.",
      unlocked: dictCount >= 5,
      progress: `${Math.min(dictCount, 5)}/5 entries`,
    },
  ];
}
