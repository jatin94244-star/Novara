import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { rateSrsCard } from "../utils/srs";
import {
  isAnalyticsEnabled,
  migrateLegacyMasteredWords,
  safeNonNegativeInt,
  safeString,
  sanitizeDictionaryPatch,
} from "../utils/storeHelpers";

const STORAGE_KEY = "novara-state";
const NovaraContext = createContext(null);

const DEFAULT_PROFILE = {
  name: "",
  username: "",
  bio: "",
  avatar: "",
  dailyGoal: 15,
  nativeLanguage: "English",
  jlptTarget: "N5",
  levels: {
    Japanese: "beginner",
  },
};

const DEFAULT_SETTINGS = {
  theme: "dark",
  autoSpeak: false,
  speechRate: 0.9,
  soundEffects: true,
  dailyReminder: false,
  saveTutorHistory: true,
  trackAnalytics: true,
};

const DEFAULT_STUDY_PLAN = {
  weeklyTargetDays: 5,
  preferredDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  focusAreas: ["lessons", "vocab", "grammar", "speaking"],
  customSessions: [],
};

const DEFAULT_LANGUAGE_PROGRESS = {
  Japanese: {
    completedLessons: [1],
    currentLesson: 2,
  },
};

const DEFAULT_STATE = {
  schemaVersion: 2,
  xp: 50,
  streak: 7,
  totalStudySeconds: 0,

  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,

  selectedLanguages: ["Japanese"],
  activeLanguage: "Japanese",

  languageProgress: DEFAULT_LANGUAGE_PROGRESS,
  masteredWordsByLang: { Japanese: [1] },
  masteredWords: [1],
  srsByLang: {},
  favouriteWordsByLang: {},
  completedGrammarByLang: { Japanese: [] },
  weakGrammarByLang: {},
  personalDictionary: [],
  tutorHistoryByLang: {},
  quizHistory: [],
  speakingHistory: [],
  listeningHistory: [],
  dailyChallenges: {
    completedKeys: [],
    history: [],
  },
  studyPlan: DEFAULT_STUDY_PLAN,
  roleplayCustomScenarios: [],
  weeklyActivity: {},
  activityLog: [],
};

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function createLanguageProgress(language) {
  return {
    completedLessons: language === "Japanese" ? [1] : [],
    currentLesson: language === "Japanese" ? 2 : 1,
  };
}

function normalizeIdMap(rawMap) {
  if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) return {};
  const out = {};
  for (const [lang, list] of Object.entries(rawMap)) {
    const cleanLang = safeString(lang, 40).trim();
    if (!cleanLang || !Array.isArray(list)) continue;
    out[cleanLang] = [
      ...new Set(
        list.filter((id) => (Number.isInteger(id) && id > 0) || (typeof id === "string" && id.trim()))
      ),
    ];
  }
  return out;
}

function normalizeSrsByLang(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  for (const [lang, cardMap] of Object.entries(raw)) {
    if (!cardMap || typeof cardMap !== "object" || Array.isArray(cardMap)) continue;
    const cleanCards = {};
    for (const [id, c] of Object.entries(cardMap)) {
      if (!c || typeof c !== "object") continue;
      cleanCards[id] = {
        repetitions: safeNonNegativeInt(c.repetitions, 0),
        intervalDays: safeNonNegativeInt(c.intervalDays, 0),
        easeFactor:
          typeof c.easeFactor === "number" && Number.isFinite(c.easeFactor)
            ? Math.max(1.3, c.easeFactor)
            : 2.5,
        lapses: safeNonNegativeInt(c.lapses, 0),
        dueAt: safeNonNegativeInt(c.dueAt, 0),
        lastQuality: typeof c.lastQuality === "number" ? c.lastQuality : null,
        lastReviewedAt: typeof c.lastReviewedAt === "number" ? c.lastReviewedAt : null,
      };
    }
    out[lang] = cleanCards;
  }
  return out;
}

function normalizeWeakGrammar(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  for (const [lang, topicMap] of Object.entries(raw)) {
    if (!topicMap || typeof topicMap !== "object" || Array.isArray(topicMap)) continue;
    const cleanTopics = {};
    for (const [topicId, item] of Object.entries(topicMap)) {
      if (!item || typeof item !== "object") continue;
      cleanTopics[topicId] = {
        misses: safeNonNegativeInt(item.misses, 0),
        attempts: safeNonNegativeInt(item.attempts, 0),
        lastMissedAt: typeof item.lastMissedAt === "number" ? item.lastMissedAt : null,
      };
    }
    out[lang] = cleanTopics;
  }
  return out;
}

function normalizeDictionary(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry) => entry && typeof entry === "object" && typeof entry.term === "string")
    .slice(0, 300)
    .map((entry) => ({
      id: safeString(String(entry.id || `${Date.now()}`), 64),
      language: safeString(entry.language || "Japanese", 40),
      term: safeString(entry.term, 140),
      reading: safeString(entry.reading || "", 140),
      meaning: safeString(entry.meaning || "", 240),
      example: safeString(entry.example || "", 300),
      notes: safeString(entry.notes || "", 400),
      favourite: Boolean(entry.favourite),
      source: safeString(entry.source || "manual", 32),
      createdAt: typeof entry.createdAt === "number" ? entry.createdAt : Date.now(),
      lastReviewedAt: typeof entry.lastReviewedAt === "number" ? entry.lastReviewedAt : null,
    }));
}

function normalizeTutorHistory(rawHistory) {
  if (!rawHistory || typeof rawHistory !== "object" || Array.isArray(rawHistory)) return {};
  const out = {};
  for (const [lang, items] of Object.entries(rawHistory)) {
    const cleanLang = safeString(lang, 40).trim();
    if (!cleanLang || !Array.isArray(items)) continue;
    out[cleanLang] = items
      .filter((m) => m && (m.role === "user" || m.role === "ai") && typeof m.text === "string")
      .slice(-30);
  }
  return out;
}

function normalizeWeeklyActivity(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const entries = Object.entries(raw)
    .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && v && typeof v === "object")
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-35);
  const out = {};
  for (const [k, v] of entries) {
    out[k] = {
      xp: safeNonNegativeInt(v.xp, 0),
      sessions: safeNonNegativeInt(v.sessions, 0),
      seconds: safeNonNegativeInt(v.seconds, 0),
    };
  }
  return out;
}

function normalizeActivityLog(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && typeof item === "object" && typeof item.title === "string")
    .slice(0, 30)
    .map((item) => ({
      id: safeString(String(item.id || Date.now()), 64),
      kind: safeString(item.kind || "study", 32),
      title: safeString(item.title, 120),
      language: safeString(item.language || "Japanese", 40),
      xp: safeNonNegativeInt(item.xp, 0),
      at: typeof item.at === "number" && Number.isFinite(item.at) ? item.at : Date.now(),
    }));
}

function normalizeHistoryArray(raw, max = 40) {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item) => item && typeof item === "object").slice(0, max);
}

function normalizeProgress(progress) {
  if (!progress || typeof progress !== "object" || Array.isArray(progress)) return {};
  const normalized = {};
  Object.keys(progress).forEach((language) => {
    const cleanLanguage = safeString(language, 40).trim();
    if (!cleanLanguage) return;
    const item = progress[language];
    normalized[cleanLanguage] = {
      completedLessons: Array.isArray(item?.completedLessons)
        ? [...new Set(item.completedLessons.filter((n) => Number.isInteger(n) && n > 0))]
        : [],
      currentLesson:
        typeof item?.currentLesson === "number" &&
        Number.isInteger(item.currentLesson) &&
        item.currentLesson > 0
          ? item.currentLesson
          : 1,
    };
  });
  return normalized;
}

function buildDefaultState() {
  return {
    ...DEFAULT_STATE,
    profile: {
      ...DEFAULT_PROFILE,
      levels: { ...DEFAULT_PROFILE.levels },
    },
    settings: { ...DEFAULT_SETTINGS },
    selectedLanguages: [...DEFAULT_STATE.selectedLanguages],
    languageProgress: {
      ...DEFAULT_LANGUAGE_PROGRESS,
      Japanese: {
        ...DEFAULT_LANGUAGE_PROGRESS.Japanese,
        completedLessons: [...DEFAULT_LANGUAGE_PROGRESS.Japanese.completedLessons],
      },
    },
    masteredWordsByLang: { Japanese: [1] },
    masteredWords: [1],
    srsByLang: {},
    favouriteWordsByLang: {},
    completedGrammarByLang: { Japanese: [] },
    weakGrammarByLang: {},
    personalDictionary: [],
    tutorHistoryByLang: {},
    quizHistory: [],
    speakingHistory: [],
    listeningHistory: [],
    dailyChallenges: { completedKeys: [], history: [] },
    studyPlan: { ...DEFAULT_STUDY_PLAN, preferredDays: [...DEFAULT_STUDY_PLAN.preferredDays], focusAreas: [...DEFAULT_STUDY_PLAN.focusAreas], customSessions: [] },
    roleplayCustomScenarios: [],
    weeklyActivity: {},
    activityLog: [],
  };
}

function parseStoredState(saved) {
  if (!saved) return buildDefaultState();
  const parsed = JSON.parse(saved);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return buildDefaultState();
  }

    const rawLanguages = Array.isArray(parsed.selectedLanguages)
      ? parsed.selectedLanguages
          .filter((lang) => typeof lang === "string" && lang.trim())
          .map((lang) => lang.trim().slice(0, 40))
      : [];

    const selectedLanguages =
      rawLanguages.length > 0 ? [...new Set(rawLanguages)] : [...DEFAULT_STATE.selectedLanguages];

    const activeLanguage =
      typeof parsed.activeLanguage === "string" && selectedLanguages.includes(parsed.activeLanguage)
        ? parsed.activeLanguage
        : selectedLanguages[0];

    let languageProgress = normalizeProgress(parsed.languageProgress);
    if (Object.keys(languageProgress).length === 0) {
      const oldCompleted = Array.isArray(parsed.completedLessons)
        ? [...parsed.completedLessons.filter((n) => Number.isInteger(n) && n > 0)]
        : [1];
      const oldCurrent =
        typeof parsed.currentLesson === "number" &&
        Number.isInteger(parsed.currentLesson) &&
        parsed.currentLesson > 0
          ? parsed.currentLesson
          : Math.max(...oldCompleted, 0) + 1;
      languageProgress = {
        [activeLanguage]: { completedLessons: oldCompleted, currentLesson: oldCurrent },
      };
    }

    selectedLanguages.forEach((language) => {
      if (!languageProgress[language]) {
        languageProgress[language] = createLanguageProgress(language);
      }
    });

    const activeProgress =
      languageProgress[activeLanguage] || createLanguageProgress(activeLanguage);
    languageProgress[activeLanguage] = activeProgress;

    const masteredWordsByLang = migrateLegacyMasteredWords(
      normalizeIdMap(parsed.masteredWordsByLang),
      parsed.masteredWords,
      activeLanguage,
      DEFAULT_STATE.masteredWords
    );
    const masteredWords = Array.isArray(masteredWordsByLang[activeLanguage])
      ? masteredWordsByLang[activeLanguage]
      : [];

    const rawSettings =
      parsed.settings && typeof parsed.settings === "object" && !Array.isArray(parsed.settings)
        ? parsed.settings
        : {};

    const settings = {
      theme: ["dark", "light", "system"].includes(rawSettings.theme)
        ? rawSettings.theme
        : DEFAULT_SETTINGS.theme,
      autoSpeak: Boolean(rawSettings.autoSpeak),
      speechRate:
        typeof rawSettings.speechRate === "number" &&
        Number.isFinite(rawSettings.speechRate) &&
        rawSettings.speechRate >= 0.6 &&
        rawSettings.speechRate <= 1.3
          ? rawSettings.speechRate
          : DEFAULT_SETTINGS.speechRate,
      soundEffects: rawSettings.soundEffects !== false,
      dailyReminder: Boolean(rawSettings.dailyReminder),
      saveTutorHistory: rawSettings.saveTutorHistory !== false,
      trackAnalytics: rawSettings.trackAnalytics !== false,
    };

    const rawProfile =
      parsed.profile && typeof parsed.profile === "object" && !Array.isArray(parsed.profile)
        ? parsed.profile
        : {};

    const levels =
      rawProfile.levels && typeof rawProfile.levels === "object" && !Array.isArray(rawProfile.levels)
        ? { ...DEFAULT_PROFILE.levels, ...rawProfile.levels }
        : { ...DEFAULT_PROFILE.levels };

    const rawDaily =
      parsed.dailyChallenges && typeof parsed.dailyChallenges === "object"
        ? parsed.dailyChallenges
        : {};

    const rawPlan =
      parsed.studyPlan && typeof parsed.studyPlan === "object" ? parsed.studyPlan : {};

    return {
      schemaVersion: 2,
      xp: safeNonNegativeInt(parsed.xp, DEFAULT_STATE.xp),
      streak: safeNonNegativeInt(parsed.streak, DEFAULT_STATE.streak),
      totalStudySeconds: safeNonNegativeInt(parsed.totalStudySeconds, 0),

      profile: {
        ...DEFAULT_PROFILE,
        ...rawProfile,
        name: safeString(rawProfile.name, 80),
        username: safeString(rawProfile.username, 60),
        bio: safeString(rawProfile.bio, 400),
        avatar: safeString(rawProfile.avatar, 200),
        dailyGoal: [5, 15, 30, 60].includes(rawProfile.dailyGoal) ? rawProfile.dailyGoal : 15,
        nativeLanguage: safeString(rawProfile.nativeLanguage || "English", 40) || "English",
        jlptTarget: safeString(rawProfile.jlptTarget || "N5", 20) || "N5",
        levels,
      },

      settings,
      selectedLanguages,
      activeLanguage,
      languageProgress,
      masteredWordsByLang,
      masteredWords,
      srsByLang: normalizeSrsByLang(parsed.srsByLang),
      favouriteWordsByLang: normalizeIdMap(parsed.favouriteWordsByLang),
      completedGrammarByLang: normalizeIdMap(parsed.completedGrammarByLang),
      weakGrammarByLang: normalizeWeakGrammar(parsed.weakGrammarByLang),
      personalDictionary: normalizeDictionary(parsed.personalDictionary),
      tutorHistoryByLang: normalizeTutorHistory(parsed.tutorHistoryByLang),
      quizHistory: normalizeHistoryArray(parsed.quizHistory, 40),
      speakingHistory: normalizeHistoryArray(parsed.speakingHistory, 30),
      listeningHistory: normalizeHistoryArray(parsed.listeningHistory, 30),
      dailyChallenges: {
        completedKeys: Array.isArray(rawDaily.completedKeys)
          ? rawDaily.completedKeys.filter((k) => typeof k === "string").slice(-60)
          : [],
        history: normalizeHistoryArray(rawDaily.history, 30),
      },
      studyPlan: {
        weeklyTargetDays:
          typeof rawPlan.weeklyTargetDays === "number" &&
          rawPlan.weeklyTargetDays >= 1 &&
          rawPlan.weeklyTargetDays <= 7
            ? rawPlan.weeklyTargetDays
            : 5,
        preferredDays: Array.isArray(rawPlan.preferredDays)
          ? rawPlan.preferredDays.filter((d) => typeof d === "string").slice(0, 7)
          : [...DEFAULT_STUDY_PLAN.preferredDays],
        focusAreas: Array.isArray(rawPlan.focusAreas)
          ? rawPlan.focusAreas.filter((f) => typeof f === "string").slice(0, 8)
          : [...DEFAULT_STUDY_PLAN.focusAreas],
        customSessions: normalizeHistoryArray(rawPlan.customSessions, 20),
      },
      roleplayCustomScenarios: normalizeHistoryArray(parsed.roleplayCustomScenarios, 12),
      weeklyActivity: normalizeWeeklyActivity(parsed.weeklyActivity),
      activityLog: normalizeActivityLog(parsed.activityLog),
      completedLessons: activeProgress.completedLessons,
      currentLesson: activeProgress.currentLesson,
    };
  }

function getInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return parseStoredState(saved);
  } catch {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    return buildDefaultState();
  }
}

function appendDailyActivity(weeklyActivity, xpAdded, countSession = true, secondsAdded = 0) {
  const key = todayKey();
  const prev = weeklyActivity?.[key] || { xp: 0, sessions: 0, seconds: 0 };
  const next = {
    ...(weeklyActivity || {}),
    [key]: {
      xp: prev.xp + safeNonNegativeInt(xpAdded, 0),
      sessions: prev.sessions + (countSession ? 1 : 0),
      seconds: (prev.seconds || 0) + safeNonNegativeInt(secondsAdded, 0),
    },
  };
  const keys = Object.keys(next).sort();
  if (keys.length > 35) {
    for (const k of keys.slice(0, keys.length - 35)) {
      delete next[k];
    }
  }
  return next;
}

function prependLog(activityLog, entry) {
  const item = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: entry.kind || "study",
    title: safeString(entry.title, 120),
    language: safeString(entry.language || "Japanese", 40),
    xp: safeNonNegativeInt(entry.xp, 0),
    at: Date.now(),
  };
  return [item, ...(Array.isArray(activityLog) ? activityLog : [])].slice(0, 30);
}

function appendAnalyticsActivity(prev, xpAdded, countSession = true, secondsAdded = 0) {
  if (!isAnalyticsEnabled(prev)) return prev.weeklyActivity;
  return appendDailyActivity(prev.weeklyActivity, xpAdded, countSession, secondsAdded);
}

function prependAnalyticsLog(prev, entry) {
  if (!isAnalyticsEnabled(prev)) return prev.activityLog;
  return prependLog(prev.activityLog, entry);
}

function useNovaraStoreState(enabled = true) {
  const [state, setState] = useState(() => (enabled ? getInitialState() : null));
  const stateRef = useRef(state);
  stateRef.current = state;
  const lastSerializedRef = useRef(
    enabled && typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null
  );

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return undefined;
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        const nextState = event.newValue ? parseStoredState(event.newValue) : buildDefaultState();
        lastSerializedRef.current = event.newValue || null;
        stateRef.current = nextState;
        setState(nextState);
      } catch {
        // ignore corrupted cross-tab event payload
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [enabled]);

  function updateState(updater) {
    setState((previousState) => {
      let baseState = previousState;
      try {
        const currentStored = localStorage.getItem(STORAGE_KEY);
        if (currentStored && currentStored !== lastSerializedRef.current) {
          baseState = parseStoredState(currentStored);
        }
      } catch {
        // ignore storage read errors
      }
      const nextState = typeof updater === "function" ? updater(baseState) : updater;
      stateRef.current = nextState;
      try {
        const serialized = JSON.stringify(nextState);
        lastSerializedRef.current = serialized;
        localStorage.setItem(STORAGE_KEY, serialized);
      } catch {
        // ignore quota errors
      }
      return nextState;
    });
  }

  function addXP(amount, meta = null) {
    const xpToAdd = safeNonNegativeInt(Number(amount), 0);
    if (xpToAdd <= 0 && !meta) return;
    updateState((prev) => ({
      ...prev,
      xp: prev.xp + xpToAdd,
      weeklyActivity: appendAnalyticsActivity(prev, xpToAdd, true),
      activityLog: meta?.title
        ? prependAnalyticsLog(prev, {
            kind: meta.kind || "practice",
            title: meta.title,
            language: meta.language || prev.activeLanguage,
            xp: xpToAdd,
          })
        : prev.activityLog,
    }));
  }

  function recordActivity(kind, title, xp = 0, language = null) {
    const safeXp = safeNonNegativeInt(Number(xp), 0);
    updateState((prev) => ({
      ...prev,
      xp: prev.xp + safeXp,
      weeklyActivity: appendAnalyticsActivity(prev, safeXp, true),
      activityLog: prependAnalyticsLog(prev, {
        kind,
        title,
        language: language || prev.activeLanguage,
        xp: safeXp,
      }),
    }));
  }

  function recordStudySeconds(seconds) {
    const delta = safeNonNegativeInt(seconds, 0);
    if (delta <= 0) return;
    updateState((prev) => {
      if (prev.settings?.trackAnalytics === false) return prev;
      return {
        ...prev,
        totalStudySeconds: (prev.totalStudySeconds || 0) + delta,
        weeklyActivity: appendDailyActivity(prev.weeklyActivity, 0, false, delta),
      };
    });
  }

  function masterWord(wordId, xpAmount = 10) {
    if (!Number.isInteger(wordId) || wordId <= 0) return;
    updateState((prev) => {
      const lang = prev.activeLanguage;
      const byLang = prev.masteredWordsByLang || {};
      const existing = Array.isArray(byLang[lang]) ? byLang[lang] : [];
      if (existing.includes(wordId)) return prev;

      const nextList = [...existing, wordId];
      const safeXp = safeNonNegativeInt(Number(xpAmount), 0);
      const nextSrs = rateSrsCard(prev.srsByLang?.[lang]?.[wordId], 4);

      return {
        ...prev,
        masteredWordsByLang: { ...byLang, [lang]: nextList },
        masteredWords: nextList,
        srsByLang: {
          ...(prev.srsByLang || {}),
          [lang]: { ...(prev.srsByLang?.[lang] || {}), [wordId]: nextSrs },
        },
        xp: prev.xp + safeXp,
        weeklyActivity: appendAnalyticsActivity(prev, safeXp, true),
        activityLog: prependAnalyticsLog(prev, {
          kind: "vocab",
          title: `Mastered ${lang} vocabulary`,
          language: lang,
          xp: safeXp,
        }),
      };
    });
  }

  function reviewSrsWord(wordId, quality, xpAmount = 5) {
    if (!Number.isInteger(wordId) || wordId <= 0) return;
    updateState((prev) => {
      const lang = prev.activeLanguage;
      const prevCard = prev.srsByLang?.[lang]?.[wordId];
      const nextCard = rateSrsCard(prevCard, quality);

      const byLang = prev.masteredWordsByLang || {};
      const existingMastered = Array.isArray(byLang[lang]) ? byLang[lang] : [];
      let nextMastered = existingMastered;
      if (quality >= 4 && nextCard.repetitions >= 1 && !existingMastered.includes(wordId)) {
        nextMastered = [...existingMastered, wordId];
      } else if (quality < 3 && existingMastered.includes(wordId)) {
        nextMastered = existingMastered.filter((id) => id !== wordId);
      }

      const safeXp = safeNonNegativeInt(Number(xpAmount), 0);

      return {
        ...prev,
        srsByLang: {
          ...(prev.srsByLang || {}),
          [lang]: { ...(prev.srsByLang?.[lang] || {}), [wordId]: nextCard },
        },
        masteredWordsByLang: { ...byLang, [lang]: nextMastered },
        masteredWords: nextMastered,
        xp: prev.xp + safeXp,
        weeklyActivity: appendAnalyticsActivity(prev, safeXp, true),
      };
    });
  }

  function toggleFavouriteWord(wordId) {
    if (!Number.isInteger(wordId) || wordId <= 0) return;
    updateState((prev) => {
      const lang = prev.activeLanguage;
      const current = Array.isArray(prev.favouriteWordsByLang?.[lang])
        ? prev.favouriteWordsByLang[lang]
        : [];
      const next = current.includes(wordId)
        ? current.filter((id) => id !== wordId)
        : [...current, wordId];
      return {
        ...prev,
        favouriteWordsByLang: { ...(prev.favouriteWordsByLang || {}), [lang]: next },
      };
    });
  }

  function addDictionaryWord(entry) {
    if (!entry || typeof entry.term !== "string" || !entry.term.trim()) return;
    updateState((prev) => {
      const lang = entry.language || prev.activeLanguage;
      const item = {
        id: `dict-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        language: safeString(lang, 40),
        term: safeString(entry.term.trim(), 140),
        reading: safeString((entry.reading || "").trim(), 140),
        meaning: safeString((entry.meaning || "").trim(), 240),
        example: safeString((entry.example || "").trim(), 300),
        notes: safeString((entry.notes || "").trim(), 400),
        favourite: Boolean(entry.favourite),
        source: safeString(entry.source || "manual", 32),
        createdAt: Date.now(),
        lastReviewedAt: null,
      };
      return {
        ...prev,
        personalDictionary: [item, ...(prev.personalDictionary || [])].slice(0, 300),
        activityLog: prependAnalyticsLog(prev, {
          kind: "dictionary",
          title: `Saved "${item.term}" to Dictionary`,
          language: lang,
          xp: 0,
        }),
      };
    });
  }

  function updateDictionaryWord(id, patch) {
    if (!id || !patch || typeof patch !== "object" || Array.isArray(patch)) return;
    updateState((prev) => ({
      ...prev,
      personalDictionary: (prev.personalDictionary || []).map((w) =>
        w.id === id ? sanitizeDictionaryPatch(w, patch) : w
      ),
    }));
  }

  function removeDictionaryWord(id) {
    updateState((prev) => ({
      ...prev,
      personalDictionary: (prev.personalDictionary || []).filter((w) => w.id !== id),
    }));
  }

  function toggleDictionaryFavourite(id) {
    updateState((prev) => ({
      ...prev,
      personalDictionary: (prev.personalDictionary || []).map((w) =>
        w.id === id ? { ...w, favourite: !w.favourite } : w
      ),
    }));
  }

  function markDictionaryReviewed(id) {
    updateState((prev) => ({
      ...prev,
      xp: prev.xp + 5,
      weeklyActivity: appendAnalyticsActivity(prev, 5, true),
      personalDictionary: (prev.personalDictionary || []).map((w) =>
        w.id === id ? { ...w, lastReviewedAt: Date.now() } : w
      ),
    }));
  }

  function toggleGrammarTopic(topicId, title, xpAmount = 20) {
    if (typeof topicId !== "string" || !topicId.trim()) return;
    updateState((prev) => {
      const lang = prev.activeLanguage;
      const byLang = prev.completedGrammarByLang || {};
      const existing = Array.isArray(byLang[lang]) ? byLang[lang] : [];
      const alreadyDone = existing.includes(topicId);
      const nextList = alreadyDone
        ? existing.filter((id) => id !== topicId)
        : [...existing, topicId];
      const safeXp = alreadyDone ? 0 : safeNonNegativeInt(Number(xpAmount), 0);

      return {
        ...prev,
        completedGrammarByLang: { ...byLang, [lang]: nextList },
        xp: prev.xp + safeXp,
        weeklyActivity: alreadyDone
          ? prev.weeklyActivity
          : appendAnalyticsActivity(prev, safeXp, true),
        activityLog: alreadyDone
          ? prev.activityLog
          : prependAnalyticsLog(prev, {
              kind: "grammar",
              title: title || "Completed grammar topic",
              language: lang,
              xp: safeXp,
            }),
      };
    });
  }

  function recordGrammarPractice(topicId, topicTitle, isCorrect, xpAmount = 10) {
    updateState((prev) => {
      const analyticsOn = prev.settings?.trackAnalytics !== false;
      const lang = prev.activeLanguage;
      const weakLang = prev.weakGrammarByLang?.[lang] || {};
      const prevStats = weakLang[topicId] || { misses: 0, attempts: 0, lastMissedAt: null };
      const nextStats = {
        misses: isCorrect ? Math.max(0, prevStats.misses - 1) : prevStats.misses + 1,
        attempts: prevStats.attempts + 1,
        lastMissedAt: isCorrect ? prevStats.lastMissedAt : Date.now(),
      };
      const safeXp = isCorrect ? safeNonNegativeInt(Number(xpAmount), 0) : 0;
      const quizEntry = analyticsOn
        ? {
            id: `gq-${Date.now()}`,
            kind: "grammar",
            language: lang,
            title: topicTitle || topicId,
            score: isCorrect ? 1 : 0,
            total: 1,
            accuracy: isCorrect ? 100 : 0,
            at: Date.now(),
          }
        : null;

      return {
        ...prev,
        weakGrammarByLang: analyticsOn
          ? {
              ...(prev.weakGrammarByLang || {}),
              [lang]: { ...weakLang, [topicId]: nextStats },
            }
          : prev.weakGrammarByLang,
        quizHistory: quizEntry
          ? [quizEntry, ...(prev.quizHistory || [])].slice(0, 40)
          : prev.quizHistory,
        xp: prev.xp + safeXp,
        weeklyActivity: safeXp
          ? appendAnalyticsActivity(prev, safeXp, true)
          : prev.weeklyActivity,
      };
    });
  }

  function recordQuizResult(kind, title, score, total, language = null) {
    updateState((prev) => {
      if (prev.settings?.trackAnalytics === false) return prev;
      const lang = language || prev.activeLanguage;
      const safeTotal = Math.max(1, safeNonNegativeInt(total, 1));
      const safeScore = Math.min(safeTotal, safeNonNegativeInt(score, 0));
      const entry = {
        id: `qz-${Date.now()}`,
        kind: safeString(kind || "quiz", 32),
        language: lang,
        title: safeString(title || "Quiz", 100),
        score: safeScore,
        total: safeTotal,
        accuracy: Math.round((safeScore / safeTotal) * 100),
        at: Date.now(),
      };
      return {
        ...prev,
        quizHistory: [entry, ...(prev.quizHistory || [])].slice(0, 40),
      };
    });
  }

  function recordSpeakingAttempt(expected, recognized, matchRatio, xpAmount = 10) {
    updateState((prev) => {
      const analyticsOn = prev.settings?.trackAnalytics !== false;
      const lang = prev.activeLanguage;
      const safeXp = safeNonNegativeInt(Number(xpAmount), 0);
      const cleanRatio = Math.min(100, Math.max(0, Math.round(Number(matchRatio) || 0)));
      const item = analyticsOn
        ? {
            id: `spk-${Date.now()}`,
            language: lang,
            expected: safeString(expected, 200),
            recognized: safeString(recognized, 200),
            matchRatio: cleanRatio,
            at: Date.now(),
          }
        : null;
      return {
        ...prev,
        speakingHistory: item
          ? [item, ...(prev.speakingHistory || [])].slice(0, 30)
          : prev.speakingHistory,
        xp: prev.xp + safeXp,
        weeklyActivity: appendAnalyticsActivity(prev, safeXp, true),
        activityLog: prependAnalyticsLog(prev, {
          kind: "speaking",
          title: `Pronunciation practice (${cleanRatio}% text match)`,
          language: lang,
          xp: safeXp,
        }),
      };
    });
  }

  function recordListeningResult(exerciseId, title, correct, total, xpAmount = 15) {
    updateState((prev) => {
      const analyticsOn = prev.settings?.trackAnalytics !== false;
      const lang = prev.activeLanguage;
      const safeTotal = Math.max(1, safeNonNegativeInt(total, 1));
      const safeCorrect = Math.min(safeTotal, safeNonNegativeInt(correct, 0));
      const accuracy = Math.round((safeCorrect / safeTotal) * 100);
      const safeXp = safeNonNegativeInt(Number(xpAmount), 0);
      const cleanTitle = safeString(title, 100);
      const item = analyticsOn
        ? {
            id: `lst-${Date.now()}`,
            language: lang,
            exerciseId: safeString(String(exerciseId), 64),
            title: cleanTitle,
            correct: safeCorrect,
            total: safeTotal,
            accuracy,
            at: Date.now(),
          }
        : null;
      const quizEntry = analyticsOn
        ? {
            id: `lqz-${Date.now()}`,
            kind: "listening",
            language: lang,
            title: cleanTitle,
            score: safeCorrect,
            total: safeTotal,
            accuracy,
            at: Date.now(),
          }
        : null;
      return {
        ...prev,
        listeningHistory: item
          ? [item, ...(prev.listeningHistory || [])].slice(0, 30)
          : prev.listeningHistory,
        quizHistory: quizEntry
          ? [quizEntry, ...(prev.quizHistory || [])].slice(0, 40)
          : prev.quizHistory,
        xp: prev.xp + safeXp,
        weeklyActivity: appendAnalyticsActivity(prev, safeXp, true),
        activityLog: prependAnalyticsLog(prev, {
          kind: "listening",
          title: `Listening: ${cleanTitle} (${accuracy}%)`,
          language: lang,
          xp: safeXp,
        }),
      };
    });
  }

  function completeDailyChallenge(challengeKey, meta, xpAmount = 30) {
    if (!challengeKey) return false;
    const currentKeys = stateRef.current?.dailyChallenges?.completedKeys || [];
    if (currentKeys.includes(challengeKey)) {
      return false;
    }

    updateState((prev) => {
      const existingKeys = prev.dailyChallenges?.completedKeys || [];
      if (existingKeys.includes(challengeKey)) {
        return prev;
      }
      const safeXp = safeNonNegativeInt(Number(xpAmount), 0);
      const entry = {
        key: challengeKey,
        date: meta?.date || todayKey(),
        language: meta?.language || prev.activeLanguage,
        category: meta?.category || "challenge",
        title: safeString(meta?.title || "Daily AI Challenge", 120),
        xp: safeXp,
        correct: Boolean(meta?.correct),
        at: Date.now(),
      };
      return {
        ...prev,
        dailyChallenges: {
          completedKeys: [...existingKeys, challengeKey].slice(-60),
          history: [entry, ...(prev.dailyChallenges?.history || [])].slice(0, 30),
        },
        xp: prev.xp + safeXp,
        weeklyActivity: appendAnalyticsActivity(prev, safeXp, true),
        activityLog: prependAnalyticsLog(prev, {
          kind: "challenge",
          title: `Daily Challenge: ${entry.title}`,
          language: entry.language,
          xp: safeXp,
        }),
      };
    });
    return true;
  }

  function updateStudyPlan(patch) {
    if (!patch || typeof patch !== "object") return;
    updateState((prev) => ({
      ...prev,
      studyPlan: { ...(prev.studyPlan || DEFAULT_STUDY_PLAN), ...patch },
    }));
  }

  function addCustomStudySession(session) {
    if (!session || !session.title?.trim()) return;
    updateState((prev) => {
      const item = {
        id: `plan-${Date.now()}`,
        title: safeString(session.title.trim(), 100),
        language: session.language || prev.activeLanguage,
        minutes: Math.max(5, Math.min(120, safeNonNegativeInt(Number(session.minutes), 15))),
        targetPage: safeString(session.targetPage || "path", 32),
        completed: false,
        createdAt: Date.now(),
      };
      return {
        ...prev,
        studyPlan: {
          ...(prev.studyPlan || DEFAULT_STUDY_PLAN),
          customSessions: [item, ...(prev.studyPlan?.customSessions || [])].slice(0, 20),
        },
      };
    });
  }

  function toggleStudySession(id) {
    updateState((prev) => ({
      ...prev,
      studyPlan: {
        ...(prev.studyPlan || DEFAULT_STUDY_PLAN),
        customSessions: (prev.studyPlan?.customSessions || []).map((s) =>
          s.id === id ? { ...s, completed: !s.completed } : s
        ),
      },
    }));
  }

  function removeStudySession(id) {
    updateState((prev) => ({
      ...prev,
      studyPlan: {
        ...(prev.studyPlan || DEFAULT_STUDY_PLAN),
        customSessions: (prev.studyPlan?.customSessions || []).filter((s) => s.id !== id),
      },
    }));
  }

  function addCustomScenario(scenario) {
    if (!scenario || !scenario.title?.trim()) return;
    updateState((prev) => {
      const item = {
        id: `custom-${Date.now()}`,
        title: safeString(scenario.title.trim(), 60),
        characterRole: safeString((scenario.characterRole || "Local partner").trim(), 60),
        description: safeString((scenario.description || "Custom AI roleplay").trim(), 140),
        starter: safeString((scenario.starter || "").trim(), 200),
        english: safeString((scenario.english || "Custom scenario opening").trim(), 200),
      };
      return {
        ...prev,
        roleplayCustomScenarios: [item, ...(prev.roleplayCustomScenarios || [])].slice(0, 12),
      };
    });
  }

  function setTutorHistory(language, messages) {
    if (!language || !Array.isArray(messages)) return;
    updateState((prev) => {
      if (prev.settings?.saveTutorHistory === false) return prev;
      return {
        ...prev,
        tutorHistoryByLang: {
          ...(prev.tutorHistoryByLang || {}),
          [language]: messages.slice(-30),
        },
      };
    });
  }

  function clearTutorHistory(language) {
    if (!language) return;
    updateState((prev) => ({
      ...prev,
      tutorHistoryByLang: { ...(prev.tutorHistoryByLang || {}), [language]: [] },
    }));
  }

  function clearAllTutorHistory() {
    updateState((prev) => ({ ...prev, tutorHistoryByLang: {} }));
  }

  function clearAnalyticsHistory() {
    updateState((prev) => ({
      ...prev,
      weeklyActivity: {},
      activityLog: [],
      quizHistory: [],
      speakingHistory: [],
      listeningHistory: [],
      totalStudySeconds: 0,
    }));
  }

  function completeLesson(lessonId, xpAmount, lessonTitle = null, accuracyPct = null) {
    updateState((prev) => {
      const language = prev.activeLanguage;
      const currentProgress = prev.languageProgress?.[language] || createLanguageProgress(language);
      const completed = Array.isArray(currentProgress.completedLessons)
        ? currentProgress.completedLessons
        : [];
      const alreadyDone = completed.includes(lessonId);
      const updatedCompleted = alreadyDone
        ? completed
        : [...completed, lessonId].sort((a, b) => a - b);
      const nextCurrentLesson = Math.max(...updatedCompleted, 0) + 1;
      const safeXp = alreadyDone ? 0 : safeNonNegativeInt(Number(xpAmount), 0);

      const quizEntry =
        typeof accuracyPct === "number" && prev.settings?.trackAnalytics !== false
          ? {
              id: `lsn-${Date.now()}`,
              kind: "lesson",
              language,
              title: lessonTitle || `Lesson ${lessonId}`,
              score: accuracyPct,
              total: 100,
              accuracy: accuracyPct,
              at: Date.now(),
            }
          : null;

      return {
        ...prev,
        xp: prev.xp + safeXp,
        languageProgress: {
          ...prev.languageProgress,
          [language]: {
            ...currentProgress,
            completedLessons: updatedCompleted,
            currentLesson: nextCurrentLesson,
          },
        },
        completedLessons: updatedCompleted,
        currentLesson: nextCurrentLesson,
        quizHistory: quizEntry
          ? [quizEntry, ...(prev.quizHistory || [])].slice(0, 40)
          : prev.quizHistory,
        weeklyActivity: safeXp
          ? appendAnalyticsActivity(prev, safeXp, true)
          : prev.weeklyActivity,
        activityLog: alreadyDone
          ? prev.activityLog
          : prependAnalyticsLog(prev, {
              kind: "lesson",
              title: lessonTitle ? `Completed "${lessonTitle}"` : `Completed Lesson ${lessonId}`,
              language,
              xp: safeXp,
            }),
      };
    });
  }

  function updateProfile(profileData) {
    if (!profileData || typeof profileData !== "object" || Array.isArray(profileData)) return;
    updateState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...profileData },
    }));
  }

  function updateSettings(settingsData) {
    if (!settingsData || typeof settingsData !== "object" || Array.isArray(settingsData)) return;
    if (typeof document !== "undefined" && typeof settingsData.theme === "string") {
      let resolved = settingsData.theme;
      if (resolved === "system" && typeof window !== "undefined" && window.matchMedia) {
        resolved = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      }
      document.documentElement.dataset.theme = resolved === "light" ? "light" : "dark";
    }
    updateState((prev) => ({
      ...prev,
      settings: { ...DEFAULT_SETTINGS, ...prev.settings, ...settingsData },
    }));
  }

  function setLanguages(languages) {
    if (!Array.isArray(languages) || languages.length === 0) return;
    updateState((prev) => {
      const uniqueLanguages = [...new Set(languages)];
      const nextActive = uniqueLanguages.includes(prev.activeLanguage)
        ? prev.activeLanguage
        : uniqueLanguages[0];
      const nextProgress = { ...prev.languageProgress };
      uniqueLanguages.forEach((lang) => {
        if (!nextProgress[lang]) nextProgress[lang] = createLanguageProgress(lang);
      });
      const activeProgress = nextProgress[nextActive];
      const activeMastered = prev.masteredWordsByLang?.[nextActive] || [];
      return {
        ...prev,
        selectedLanguages: uniqueLanguages,
        activeLanguage: nextActive,
        languageProgress: nextProgress,
        masteredWords: activeMastered,
        completedLessons: activeProgress.completedLessons,
        currentLesson: activeProgress.currentLesson,
      };
    });
  }

  function addLanguage(language) {
    if (!language) return;
    updateState((prev) => {
      if (prev.selectedLanguages.includes(language)) return prev;
      const nextProgress = { ...prev.languageProgress };
      if (!nextProgress[language]) nextProgress[language] = createLanguageProgress(language);
      return {
        ...prev,
        selectedLanguages: [...prev.selectedLanguages, language],
        languageProgress: nextProgress,
      };
    });
  }

  function removeLanguage(language) {
    updateState((prev) => {
      if (prev.selectedLanguages.length <= 1) return prev;
      const updated = prev.selectedLanguages.filter((item) => item !== language);
      const nextActive = prev.activeLanguage === language ? updated[0] : prev.activeLanguage;
      const nextProgress = { ...prev.languageProgress };
      delete nextProgress[language];
      const activeProgress = nextProgress[nextActive] || createLanguageProgress(nextActive);
      if (!nextProgress[nextActive]) nextProgress[nextActive] = activeProgress;
      const activeMastered = prev.masteredWordsByLang?.[nextActive] || [];
      return {
        ...prev,
        selectedLanguages: updated,
        activeLanguage: nextActive,
        languageProgress: nextProgress,
        masteredWords: activeMastered,
        completedLessons: activeProgress.completedLessons,
        currentLesson: activeProgress.currentLesson,
      };
    });
  }

  function setActiveLanguage(language) {
    updateState((prev) => {
      const nextSelected = prev.selectedLanguages.includes(language)
        ? prev.selectedLanguages
        : [...prev.selectedLanguages, language];
      const nextProgress = { ...prev.languageProgress };
      if (!nextProgress[language]) nextProgress[language] = createLanguageProgress(language);
      const progress = nextProgress[language];
      const activeMastered = prev.masteredWordsByLang?.[language] || [];
      return {
        ...prev,
        selectedLanguages: nextSelected,
        activeLanguage: language,
        languageProgress: nextProgress,
        masteredWords: activeMastered,
        completedLessons: progress.completedLessons,
        currentLesson: progress.currentLesson,
      };
    });
  }

  function resetProgress() {
    updateState(buildDefaultState());
  }

  function exportProgress() {
    return JSON.stringify(state, null, 2);
  }

  return {
    state,
    addXP,
    recordActivity,
    recordStudySeconds,
    masterWord,
    reviewSrsWord,
    toggleFavouriteWord,
    addDictionaryWord,
    updateDictionaryWord,
    removeDictionaryWord,
    toggleDictionaryFavourite,
    markDictionaryReviewed,
    toggleGrammarTopic,
    recordGrammarPractice,
    recordQuizResult,
    recordSpeakingAttempt,
    recordListeningResult,
    completeDailyChallenge,
    updateStudyPlan,
    addCustomStudySession,
    toggleStudySession,
    removeStudySession,
    addCustomScenario,
    setTutorHistory,
    clearTutorHistory,
    clearAllTutorHistory,
    clearAnalyticsHistory,
    completeLesson,
    updateProfile,
    updateSettings,
    setLanguages,
    addLanguage,
    removeLanguage,
    setActiveLanguage,
    resetProgress,
    exportProgress,
  };
}

export function NovaraProvider({ children }) {
  const store = useNovaraStoreState(true);
  const themePref = store.state?.settings?.theme || "dark";
  const recordStudySecondsRef = useRef(store.recordStudySeconds);
  recordStudySecondsRef.current = store.recordStudySeconds;

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const applyResolvedTheme = () => {
      let resolved = themePref;
      if (themePref === "system" && typeof window !== "undefined" && window.matchMedia) {
        resolved = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
      }
      document.documentElement.dataset.theme = resolved === "light" ? "light" : "dark";
    };
    applyResolvedTheme();
    if (themePref === "system" && typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: light)");
      mq.addEventListener?.("change", applyResolvedTheme);
      return () => mq.removeEventListener?.("change", applyResolvedTheme);
    }
    return undefined;
  }, [themePref]);

  // Measure real active study time only when this tab is visible and focused
  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const timer = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        (!document.hasFocus || document.hasFocus())
      ) {
        recordStudySecondsRef.current(30);
      }
    }, 30_000);
    return () => clearInterval(timer);
  }, []);

  return React.createElement(NovaraContext.Provider, { value: store }, children);
}

export function useNovaraStore() {
  const shared = useContext(NovaraContext);
  const fallback = useNovaraStoreState(!shared);
  return shared || fallback;
}
