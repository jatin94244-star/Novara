import React, { useEffect, useState } from "react";
import { AlertCircle, Check, CheckCircle2, History, Sparkles, Zap } from "lucide-react";
import { getLanguageMeta } from "../data/curriculum";
import { DAILY_CHALLENGE_CATEGORIES, getFallbackChallenge } from "../data/practiceData";
import { resolveChallengePayload } from "../utils/challengeMatch";
import { AIService } from "../services/AIService";
import { todayKey, useNovaraStore } from "../store/useNovaraStore";
import { GlassCard, LanguageBadge, SpeakButton } from "../components/GlassUI";

const CATEGORY_LABELS = {
  vocabulary: "Vocabulary",
  grammar: "Grammar",
  translation: "Translation",
  sentence_building: "Sentence Building",
  listening: "Listening",
  conversation: "Conversation",
};

export default function DailyChallenge() {
  const { state, completeDailyChallenge } = useNovaraStore();
  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const currentLevel = state?.profile?.levels?.[activeLanguage] || "beginner";
  const speechRate = state?.settings?.speechRate ?? 0.9;

  const [category, setCategory] = useState("vocabulary");
  const [challenge, setChallenge] = useState(() =>
    getFallbackChallenge(activeLanguage, "vocabulary", currentLevel)
  );
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const [rewardStatus, setRewardStatus] = useState("");

  const dateKey = todayKey();
  const challengeKey = `${dateKey}:${activeLanguage}:${category}`;
  const completedKeys = state?.dailyChallenges?.completedKeys || [];
  const alreadyClaimed = completedKeys.includes(challengeKey);

  useEffect(() => {
    setChallenge(getFallbackChallenge(activeLanguage, category, currentLevel));
    setSelected(null);
    setSubmitted(false);
    setAiError("");
    setRewardStatus("");
  }, [activeLanguage, category, currentLevel]);

  async function generateWithAI() {
    if (generating) return;
    setGenerating(true);
    setAiError("");
    setSelected(null);
    setSubmitted(false);
    setRewardStatus("");

    try {
      const data = await AIService.generateDailyChallenge({
        language: langMeta.iso,
        category,
        level: currentLevel,
      });

      const resolved = resolveChallengePayload(data);
      if (!resolved) {
        throw new Error("AI challenge format was incomplete; keeping curated challenge.");
      }

      setChallenge({
        category,
        difficulty: currentLevel,
        source: "ai",
        prompt: data.reply,
        options: resolved.options,
        answer: resolved.answer,
        explanation: data.explanation || "",
      });
    } catch (err) {
      setAiError(err?.message || "Could not reach AI; using curated challenge.");
    } finally {
      setGenerating(false);
    }
  }

  function handleSubmit() {
    if (!selected || submitted) return;
    setSubmitted(true);
    const isCorrect = selected === challenge.answer;
    if (alreadyClaimed) {
      setRewardStatus("Already completed today — duplicate XP reward prevented.");
      return;
    }
    const xp = isCorrect ? 30 : 10;
    const awarded = completeDailyChallenge(
      challengeKey,
      {
        date: dateKey,
        language: activeLanguage,
        category,
        title: `${CATEGORY_LABELS[category]} (${activeLanguage})`,
        correct: isCorrect,
      },
      xp
    );
    setRewardStatus(
      awarded
        ? `Recorded! Earned +${xp} XP for today's ${CATEGORY_LABELS[category]} challenge.`
        : "Already completed today — duplicate XP reward prevented."
    );
  }

  const history = Array.isArray(state?.dailyChallenges?.history)
    ? state.dailyChallenges.history
    : [];

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <Zap size={13} />
            <span>DAILY CHALLENGE</span>
          </div>
          <h1 className="nv-page-title">AI Daily Challenge</h1>
          <p className="nv-page-subtitle">
            Practice one focused {langMeta.name} challenge across 6 skill categories. Rewards are
            strictly limited to one claim per category per day.
          </p>
        </div>

        <LanguageBadge language={activeLanguage} showNative />
      </div>

      {/* CATEGORY TABS */}
      <div className="nv-pill-tabs" role="tablist">
        {DAILY_CHALLENGE_CATEGORIES.map((cat) => {
          const done = completedKeys.includes(`${dateKey}:${activeLanguage}:${cat}`);
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`nv-pill-tab ${category === cat ? "is-active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              <span>{CATEGORY_LABELS[cat]}</span>
              {done && <CheckCircle2 size={12} style={{ color: "var(--success)" }} />}
            </button>
          );
        })}
      </div>

      {/* CHALLENGE CARD */}
      <GlassCard style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span className="nv-tag nv-tag--accent" style={{ textTransform: "capitalize" }}>
              {CATEGORY_LABELS[category]} · {challenge.difficulty}
            </span>
            <span className="nv-tag">
              {challenge.source === "ai" ? "AI Generated" : "Curated Challenge"}
            </span>
            {alreadyClaimed && <span className="nv-tag nv-tag--success">Completed Today</span>}
          </div>

          <button
            type="button"
            className="nv-btn nv-btn--secondary nv-btn--sm"
            onClick={generateWithAI}
            disabled={generating}
          >
            <Sparkles size={14} />
            <span>{generating ? "Generating..." : "Generate AI Challenge"}</span>
          </button>
        </div>

        {aiError && (
          <div className="nv-alert nv-alert--warning">
            <AlertCircle size={15} />
            <span>{aiError}</span>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20, lineHeight: 1.4 }}>{challenge.prompt}</h2>
          {category === "listening" && (
            <SpeakButton text={challenge.prompt} language={activeLanguage} rate={speechRate} />
          )}
        </div>

        <div className="nv-answer-grid">
          {challenge.options.map((opt, idx) => {
            const isRight = opt === challenge.answer;
            let cls = "";
            if (submitted) {
              if (isRight) cls = "is-correct";
              else if (opt === selected) cls = "is-incorrect";
            } else if (opt === selected) {
              cls = "is-correct";
            }
            return (
              <button
                key={`${idx}-${opt}`}
                type="button"
                disabled={submitted}
                className={`nv-answer-option ${cls}`}
                onClick={() => setSelected(opt)}
              >
                <span className="nv-answer-key">{String.fromCharCode(65 + idx)}</span>
                <span style={{ flex: 1 }}>{opt}</span>
                {submitted && isRight && <Check size={15} style={{ color: "var(--success)" }} />}
              </button>
            );
          })}
        </div>

        {submitted && (
          <div className={`nv-alert ${selected === challenge.answer ? "nv-alert--success" : "nv-alert--danger"}`}>
            <div>
              <strong style={{ display: "block", marginBottom: 4 }}>
                {selected === challenge.answer ? "Challenge Solved!" : `Correct answer: ${challenge.answer}`}
              </strong>
              <span>{challenge.explanation}</span>
              {rewardStatus && (
                <div style={{ marginTop: 6, fontSize: 12, fontWeight: 600 }}>{rewardStatus}</div>
              )}
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            className="nv-btn nv-btn--primary"
            disabled={!selected || submitted}
            onClick={handleSubmit}
          >
            {alreadyClaimed ? "Submit Practice (No Duplicate XP)" : "Submit Answer (+30 XP)"}
          </button>
        </div>
      </GlassCard>

      {/* HISTORY */}
      <GlassCard>
        <div className="nv-eyebrow">
          <History size={12} />
          <span>CHALLENGE HISTORY ({history.length})</span>
        </div>
        <h2 className="nv-panel-title" style={{ marginBottom: 12 }}>
          Completed Daily Challenges
        </h2>
        {history.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
            Complete a challenge above to build your daily challenge streak log.
          </p>
        ) : (
          <div className="nv-activity-list">
            {history.slice(0, 8).map((item) => (
              <div key={item.key} className="nv-activity-row">
                <div>
                  <strong>{item.title}</strong>
                  <small>
                    {item.date} · {item.correct ? "Passed" : "Attempted"}
                  </small>
                </div>
                <span className="nv-xp-chip">+{item.xp} XP</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </section>
  );
}
