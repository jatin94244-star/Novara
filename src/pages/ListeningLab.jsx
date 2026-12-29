import React, { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Headphones, History } from "lucide-react";
import { getLanguageMeta } from "../data/curriculum";
import { LISTENING_EXERCISES } from "../data/practiceData";
import { useNovaraStore } from "../store/useNovaraStore";
import {
  AudioPlayerBar,
  GlassCard,
  LanguageBadge,
} from "../components/GlassUI";

export default function ListeningLab() {
  const { state, updateSettings, recordListeningResult } = useNovaraStore();
  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const speechRate = state?.settings?.speechRate ?? 0.9;

  const exercises = LISTENING_EXERCISES[activeLanguage] || LISTENING_EXERCISES.Japanese;
  const [difficulty, setDifficulty] = useState("all");
  const visible =
    difficulty === "all" ? exercises : exercises.filter((ex) => ex.level === difficulty);

  const [selectedId, setSelectedId] = useState(exercises[0].id);
  const activeExercise = visible.find((ex) => ex.id === selectedId) || visible[0] || exercises[0];

  const [mcSelected, setMcSelected] = useState(null);
  const [blankInput, setBlankInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    setSelectedId((LISTENING_EXERCISES[activeLanguage] || LISTENING_EXERCISES.Japanese)[0].id);
    setMcSelected(null);
    setBlankInput("");
    setSubmitted(false);
    setShowTranscript(false);
  }, [activeLanguage]);

  function selectExercise(ex) {
    setSelectedId(ex.id);
    setMcSelected(null);
    setBlankInput("");
    setSubmitted(false);
    setShowTranscript(false);
  }

  function handleCheck(e) {
    e.preventDefault();
    if (!mcSelected || submitted) return;
    setSubmitted(true);
    const mcRight = mcSelected === activeExercise.answer;
    const blankRight =
      blankInput.trim().toLowerCase() === activeExercise.blankAnswer.trim().toLowerCase();
    const correctCount = (mcRight ? 1 : 0) + (blankRight ? 1 : 0);
    recordListeningResult(activeExercise.id, activeExercise.title, correctCount, 2, correctCount * 10 + 5);
  }

  const mcCorrect = mcSelected === activeExercise.answer;
  const blankCorrect =
    blankInput.trim().toLowerCase() === activeExercise.blankAnswer.trim().toLowerCase();
  const history = (state?.listeningHistory || []).filter((h) => h.language === activeLanguage);

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <Headphones size={13} />
            <span>AUDIO COMPREHENSION</span>
          </div>
          <h1 className="nv-page-title">{langMeta.name} Listening Lab</h1>
          <p className="nv-page-subtitle">
            Train your ear using real browser Web Speech audio playback, comprehension checks,
            fill-in-the-blank listening, and transcripts.
          </p>
        </div>
        <LanguageBadge language={activeLanguage} showNative />
      </div>

      {/* DIFFICULTY & EXERCISE SELECTOR */}
      <div className="nv-pill-tabs">
        {["all", "beginner", "intermediate", "advanced"].map((lvl) => (
          <button
            key={lvl}
            type="button"
            className={`nv-pill-tab ${difficulty === lvl ? "is-active" : ""}`}
            onClick={() => setDifficulty(lvl)}
            style={{ textTransform: "capitalize" }}
          >
            {lvl}
          </button>
        ))}
      </div>

      <div className="nv-scenario-strip">
        {visible.map((ex) => (
          <button
            key={ex.id}
            type="button"
            className={`nv-scenario-pill ${activeExercise.id === ex.id ? "is-active" : ""}`}
            onClick={() => selectExercise(ex)}
          >
            <strong>{ex.title}</strong>
            <small style={{ textTransform: "capitalize" }}>{ex.level}</small>
          </button>
        ))}
      </div>

      {/* AUDIO PLAYER + EXERCISES */}
      <GlassCard style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <span className="nv-tag" style={{ textTransform: "capitalize" }}>
              {activeExercise.level}
            </span>
            <h2 className="nv-panel-title" style={{ marginTop: 6 }}>
              {activeExercise.title}
            </h2>
          </div>

          <button
            type="button"
            className="nv-btn nv-btn--ghost nv-btn--sm"
            onClick={() => setShowTranscript((s) => !s)}
          >
            {showTranscript ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>{showTranscript ? "Hide Transcript" : "Show Transcript"}</span>
          </button>
        </div>

        <AudioPlayerBar
          text={activeExercise.audioText}
          language={activeLanguage}
          rate={speechRate}
          onRateChange={(r) => updateSettings({ speechRate: r })}
        />

        {showTranscript && (
          <div className="nv-glass-subcard">
            <span className="nv-eyebrow">TRANSCRIPT & TRANSLATION</span>
            <p style={{ margin: "6px 0 4px", fontSize: 16, fontWeight: 600 }}>
              {activeExercise.audioText}
            </p>
            <small style={{ color: "var(--text-muted)" }}>{activeExercise.translation}</small>
          </div>
        )}

        <form onSubmit={handleCheck} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* PART 1: MULTIPLE CHOICE */}
          <div>
            <div className="nv-eyebrow" style={{ marginBottom: 8 }}>
              1. LISTENING COMPREHENSION
            </div>
            <strong style={{ display: "block", fontSize: 15, marginBottom: 10 }}>
              {activeExercise.question}
            </strong>
            <div className="nv-answer-grid">
              {activeExercise.options.map((opt) => {
                let cls = "";
                if (submitted) {
                  if (opt === activeExercise.answer) cls = "is-correct";
                  else if (opt === mcSelected) cls = "is-incorrect";
                } else if (opt === mcSelected) {
                  cls = "is-correct";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted}
                    className={`nv-answer-option ${cls}`}
                    onClick={() => setMcSelected(opt)}
                  >
                    <span style={{ flex: 1 }}>{opt}</span>
                    {submitted && opt === activeExercise.answer && (
                      <Check size={15} style={{ color: "var(--success)" }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* PART 2: FILL IN THE BLANK */}
          <div>
            <div className="nv-eyebrow" style={{ marginBottom: 8 }}>
              2. FILL IN THE MISSING WORD
            </div>
            <p style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 500 }}>
              {activeExercise.blankSentence}
            </p>
            <input
              className="nv-input"
              disabled={submitted}
              value={blankInput}
              onChange={(e) => setBlankInput(e.target.value)}
              placeholder="Type the missing word you heard..."
            />
          </div>

          {submitted && (
            <div className={`nv-alert ${mcCorrect && blankCorrect ? "nv-alert--success" : "nv-alert--warning"}`}>
              <div>
                <strong style={{ display: "block", marginBottom: 4 }}>
                  Result: {(mcCorrect ? 1 : 0) + (blankCorrect ? 1 : 0)}/2 correct
                </strong>
                <span>
                  Comprehension: {mcCorrect ? "Correct" : `Answer is "${activeExercise.answer}"`} ·
                  Blank: {blankCorrect ? "Correct" : `Expected "${activeExercise.blankAnswer}"`}
                </span>
              </div>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            {submitted ? (
              <button
                type="button"
                className="nv-btn nv-btn--secondary"
                onClick={() => selectExercise(activeExercise)}
              >
                Retry Exercise
              </button>
            ) : (
              <button type="submit" className="nv-btn nv-btn--primary" disabled={!mcSelected}>
                Check Answers
              </button>
            )}
          </div>
        </form>
      </GlassCard>

      {/* HISTORY */}
      <GlassCard>
        <div className="nv-eyebrow">
          <History size={12} />
          <span>LISTENING RESULTS ({history.length})</span>
        </div>
        <h2 className="nv-panel-title" style={{ marginBottom: 12 }}>
          Recent {langMeta.name} Scores
        </h2>
        {history.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
            Complete an exercise above to record listening accuracy.
          </p>
        ) : (
          <div className="nv-activity-list">
            {history.slice(0, 5).map((item) => (
              <div key={item.id} className="nv-activity-row">
                <div>
                  <strong>{item.title}</strong>
                  <small>
                    {item.correct}/{item.total} correct
                  </small>
                </div>
                <span className="nv-xp-chip">{item.accuracy}%</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </section>
  );
}
