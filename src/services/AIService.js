const API_URL = "/api/ai";
const REQUEST_TIMEOUT_MS = 35_000;

async function requestAI(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("NOVARA AI timed out. Please try again.");
    }
    throw new Error("Could not connect to NOVARA AI.");
  } finally {
    clearTimeout(timer);
  }

  let data;

  try {
    const raw = await response.text();
    data = JSON.parse(raw);
  } catch {
    throw new Error("NOVARA AI returned an invalid response.");
  }

  if (!response.ok || !data?.ok) {
    throw new Error(
      data?.error || "NOVARA AI request failed."
    );
  }

  return data;
}

export const AIService = {
  mode: "cloudflare",

  tutor: async (message, context = {}) => {
    const result = await requestAI({
      mode: "tutor",
      language: context.language || "ja",
      message,
      scenario: context.scenario || null,
      history: context.history || [],
      context: {
        level: context.level || null,
        lessonId: context.lessonId || null,
        task: context.task || "chat",
        challengeCategory: context.challengeCategory || null,
      },
    });

    return result.data;
  },

  summarizeConversation: async ({ language = "ja", history = [], level = "beginner", mode = "tutor", scenario = null }) => {
    const result = await requestAI({
      mode: mode === "conversation" ? "conversation" : "tutor",
      language,
      message: "Summarize our practice conversation and list key takeaways.",
      scenario,
      history,
      context: {
        level,
        task: "summary",
      },
    });
    return result.data;
  },

  generateDailyChallenge: async ({ language = "ja", category = "vocabulary", level = "beginner" }) => {
    const result = await requestAI({
      mode: "tutor",
      language,
      message: `Generate today's ${category} challenge at ${level} difficulty.`,
      context: {
        level,
        task: "challenge",
        challengeCategory: category,
      },
    });
    return result.data;
  },

  explainGrammarTopic: async ({ language = "ja", topicTitle, level = "beginner" }) => {
    const result = await requestAI({
      mode: "tutor",
      language,
      message: `Explain the grammar topic: ${topicTitle}`,
      context: {
        level,
        task: "grammar_explain",
      },
    });
    return result.data;
  },

  checkAnswer: async (answer, expected, language = "ja") => {
    const result = await requestAI({
      mode: "grammar",
      language,
      message: answer,
      context: {
        expected: expected || null,
      },
    });

    return result.data;
  },

  generateExercise: async (skill, language = "ja") => {
    const result = await requestAI({
      mode: "tutor",
      language,
      message: `Create a short practice exercise for: ${
        skill || "everyday conversation"
      }.`,
      context: {
        level: null,
        lessonId: null,
      },
    });

    return result.data;
  },

  generateLesson: async (context = {}) => {
    const result = await requestAI({
      mode: "tutor",
      language: context.language || "ja",
      message: "Create a short practical lesson for a learner.",
      context: {
        level: context.level || "beginner",
        lessonId: context.lessonId || null,
      },
    });

    return result.data;
  },

  analyzeWriting: async (text, context = {}) => {
    const result = await requestAI({
      mode: "grammar",
      language: context.language || "ja",
      message: text || "",
      context: {
        level: context.level || null,
        lessonId: context.lessonId || null,
      },
    });

    return result.data;
  },

  evaluateConversation: async (
    message,
    context = {}
  ) => {
    const result = await requestAI({
      mode: "conversation",
      language: context.language || "ja",
      message: message || "",
      scenario: context.scenario || "general",
      history: context.history || [],
      context: {
        level: context.level || null,
        lessonId: context.lessonId || null,
        character: context.character || null,
      },
    });

    return result.data;
  },
};