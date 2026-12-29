import { CURRICULUM_LESSONS, GRAMMAR_TOPICS, VOCABULARY_DECKS } from "../data/curriculum";
import { isCardDue } from "./srs";

function levelRank(level) {
  switch (String(level || "beginner").toLowerCase()) {
    case "elementary":
      return 1;
    case "intermediate":
      return 2;
    case "advanced":
      return 3;
    default:
      return 0;
  }
}

export function buildAdaptivePlan(state, languageName) {
  const lang = languageName || state?.activeLanguage || "Japanese";
  const lessons = CURRICULUM_LESSONS[lang] || CURRICULUM_LESSONS.Japanese;
  const grammar = GRAMMAR_TOPICS[lang] || GRAMMAR_TOPICS.Japanese;
  const vocab = VOCABULARY_DECKS[lang] || VOCABULARY_DECKS.Japanese;

  const profileLevel = state?.profile?.levels?.[lang] || "beginner";
  const progress = state?.languageProgress?.[lang] || {
    completedLessons: lang === "Japanese" ? [1] : [],
    currentLesson: lang === "Japanese" ? 2 : 1,
  };
  const completedLessons = Array.isArray(progress.completedLessons) ? progress.completedLessons : [];
  const completedGrammar = Array.isArray(state?.completedGrammarByLang?.[lang])
    ? state.completedGrammarByLang[lang]
    : [];

  const srsMap = state?.srsByLang?.[lang] || {};
  const now = Date.now();
  const dueWords = vocab.filter((word) => isCardDue(srsMap[word.id], now));

  const weakMap = state?.weakGrammarByLang?.[lang] || {};
  const weakTopics = grammar
    .map((topic) => {
      const stats = weakMap[topic.id];
      return {
        ...topic,
        misses: stats?.misses || 0,
        attempts: stats?.attempts || 0,
      };
    })
    .filter((t) => t.misses > 0)
    .sort((a, b) => b.misses - a.misses);

  const langQuizzes = (state?.quizHistory || []).filter((q) => q.language === lang);
  const avgQuizAccuracy = langQuizzes.length
    ? Math.round(langQuizzes.reduce((acc, q) => acc + (q.accuracy || 0), 0) / langQuizzes.length)
    : null;

  const speakingAttempts = (state?.speakingHistory || []).filter((s) => s.language === lang);
  const listeningAttempts = (state?.listeningHistory || []).filter((l) => l.language === lang);

  // Recommend difficulty dynamically from measured quiz accuracy + completed lessons
  let recommendedDifficulty = profileLevel;
  let difficultyReason = `Matches your ${profileLevel} profile setting for ${lang}.`;

  if (avgQuizAccuracy !== null && avgQuizAccuracy < 60 && levelRank(profileLevel) > 0) {
    recommendedDifficulty = "beginner";
    difficultyReason = `Recent ${lang} quiz average is ${avgQuizAccuracy}%; reinforcing foundations is recommended.`;
  } else if (
    completedLessons.length >= 4 &&
    (avgQuizAccuracy === null || avgQuizAccuracy >= 80) &&
    levelRank(profileLevel) < 2
  ) {
    recommendedDifficulty = "intermediate";
    difficultyReason = `${completedLessons.length}/${lessons.length} lessons completed with strong accuracy; ready for Intermediate content.`;
  }

  const nextLesson =
    lessons.find((l) => !completedLessons.includes(l.id)) || lessons[lessons.length - 1];

  const recommendations = [];

  if (weakTopics.length > 0) {
    const topWeak = weakTopics[0];
    recommendations.push({
      id: "weak-grammar",
      priority: "High",
      category: "Grammar Revision",
      title: `Review "${topWeak.title}"`,
      reason: `Recorded ${topWeak.misses} incorrect check${topWeak.misses === 1 ? "" : "s"} on this topic.`,
      page: "grammar",
      actionLabel: "Practice in Grammar Studio",
    });
  }

  if (dueWords.length > 0) {
    recommendations.push({
      id: "due-srs",
      priority: dueWords.length >= 5 ? "High" : "Medium",
      category: "Spaced Repetition",
      title: `Review ${dueWords.length} due ${lang} word${dueWords.length === 1 ? "" : "s"}`,
      reason: "Scheduled by SM-2 intervals to prevent forgetting.",
      page: "vocab",
      actionLabel: "Start SRS Session",
    });
  }

  if (nextLesson) {
    recommendations.push({
      id: "next-lesson",
      priority: "Medium",
      category: "Curriculum Path",
      title: `Lesson ${nextLesson.id}: ${nextLesson.title}`,
      reason: completedLessons.length
        ? `Continues after ${completedLessons.length} completed ${lang} lesson${completedLessons.length === 1 ? "" : "s"}.`
        : `Best starting point for your ${lang} track.`,
      page: "lesson",
      lessonId: nextLesson.id,
      actionLabel: "Open Lesson",
    });
  }

  if (speakingAttempts.length === 0) {
    recommendations.push({
      id: "try-speaking",
      priority: "Suggested",
      category: "Speaking Practice",
      title: `Try a ${lang} Pronunciation drill`,
      reason: `No speaking sessions logged yet for ${lang}.`,
      page: "pronunciation",
      actionLabel: "Open Pronunciation Lab",
    });
  }

  if (listeningAttempts.length === 0) {
    recommendations.push({
      id: "try-listening",
      priority: "Suggested",
      category: "Listening Comprehension",
      title: `Complete a ${lang} Listening exercise`,
      reason: `No listening exercises completed yet for ${lang}.`,
      page: "listening",
      actionLabel: "Open Listening Lab",
    });
  }

  const unstudiedGrammar = grammar.find((g) => !completedGrammar.includes(g.id));
  if (unstudiedGrammar && recommendations.length < 4) {
    recommendations.push({
      id: "next-grammar",
      priority: "Suggested",
      category: "Grammar Growth",
      title: `Explore "${unstudiedGrammar.title}"`,
      reason: `Next unstudied ${unstudiedGrammar.level} topic in ${lang}.`,
      page: "grammar",
      actionLabel: "Study Topic",
    });
  }

  return {
    recommendedDifficulty,
    difficultyReason,
    nextLesson,
    weakTopics,
    dueWords,
    avgQuizAccuracy,
    speakingCount: speakingAttempts.length,
    listeningCount: listeningAttempts.length,
    recommendations: recommendations.slice(0, 4),
  };
}
