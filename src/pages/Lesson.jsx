import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Award, Check, Sparkles } from "lucide-react";
import { CURRICULUM_LESSONS, getLanguageMeta } from "../data/curriculum";
import { useNovaraStore } from "../store/useNovaraStore";
import { speakText } from "../utils/speech";
import {
  AnimatedProgressBar,
  GlassCard,
  LanguageBadge,
  SpeakButton,
} from "../components/GlassUI";

export default function Lesson({ setPage, completeLesson, lessonId }) {
  const { state } = useNovaraStore();
  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const autoSpeak = Boolean(state?.settings?.autoSpeak);
  const speechRate = state?.settings?.speechRate ?? 0.9;

  const lessons = CURRICULUM_LESSONS[activeLanguage] || CURRICULUM_LESSONS.Japanese;
  const activeLessonId = Number(lessonId) || 1;
  const lesson = lessons.find((l) => l.id === activeLessonId) || lessons[0];
  const questions = lesson.questions;

  const [mode, setMode] = useState("learn");
  const [wordIndex, setWordIndex] = useState(0);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [rewarded, setRewarded] = useState(false);

  useEffect(() => {
    setMode("learn");
    setWordIndex(0);
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setRewarded(false);
  }, [activeLanguage, activeLessonId]);

  useEffect(() => {
    if (mode === "learn" && autoSpeak && lesson.vocabulary[wordIndex]?.jp) {
      speakText(lesson.vocabulary[wordIndex].jp, activeLanguage, speechRate);
    }
  }, [mode, wordIndex, autoSpeak, activeLanguage, speechRate, lesson.vocabulary]);

  useEffect(() => {
    if (!finished || rewarded) return;
    const xp = score * 25;
    const accuracy = Math.round((score / questions.length) * 100);
    if (typeof completeLesson === "function") {
      completeLesson(lesson.id, xp, lesson.title, accuracy);
    }
    setRewarded(true);
  }, [finished, rewarded, score, questions.length, completeLesson, lesson.id, lesson.title]);

  const question = questions[current];
  const answered = selected !== null;
  const correct = selected === question.answer;

  function chooseAnswer(option) {
    if (answered) return;
    setSelected(option);
    if (option === question.answer) {
      setScore((prev) => prev + 1);
    }
  }

  function nextQuestion() {
    if (current === questions.length - 1) {
      setFinished(true);
      return;
    }
    setCurrent((prev) => prev + 1);
    setSelected(null);
  }

  function nextWord() {
    if (wordIndex === lesson.vocabulary.length - 1) {
      setMode("practice");
      return;
    }
    setWordIndex((prev) => prev + 1);
  }

  function restartLesson() {
    setMode("learn");
    setWordIndex(0);
    setCurrent(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setRewarded(false);
  }

  if (finished) {
    const xp = score * 25;
    const accuracy = Math.round((score / questions.length) * 100);

    return (
      <section className="nv-page" style={{ maxWidth: 760, margin: "0 auto" }}>
        <GlassCard style={{ textAlign: "center", padding: "38px 24px" }}>
          <div
            className="nv-ai-avatar"
            style={{ width: 64, height: 64, borderRadius: 20, margin: "0 auto 16px" }}
          >
            <Award size={28} />
          </div>

          <div className="nv-eyebrow">MISSION COMPLETE</div>
          <h1 className="nv-page-title" style={{ marginTop: 8 }}>
            {accuracy >= 75 ? "Strong session!" : "Good practice!"}
          </h1>
          <p className="nv-page-subtitle" style={{ margin: "0 auto 24px" }}>
            You completed <strong>{lesson.title}</strong> in {langMeta.name}.
          </p>

          <div className="nv-grid-3" style={{ marginBottom: 26 }}>
            <div className="nv-glass-subcard">
              <strong style={{ display: "block", fontSize: 24 }}>
                {score}/{questions.length}
              </strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Correct</span>
            </div>
            <div className="nv-glass-subcard">
              <strong style={{ display: "block", fontSize: 24 }}>+{xp}</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>XP earned</span>
            </div>
            <div className="nv-glass-subcard">
              <strong style={{ display: "block", fontSize: 24 }}>{accuracy}%</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Accuracy</span>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            <button
              type="button"
              className="nv-btn nv-btn--primary"
              onClick={() => setPage("path")}
            >
              Back to Lessons
            </button>
            <button
              type="button"
              className="nv-btn nv-btn--secondary"
              onClick={restartLesson}
            >
              Practice Again
            </button>
          </div>
        </GlassCard>
      </section>
    );
  }

  if (mode === "learn") {
    const word = lesson.vocabulary[wordIndex];
    const learnProgress = Math.round(((wordIndex + 1) / lesson.vocabulary.length) * 100);

    return (
      <section className="nv-page" style={{ maxWidth: 820, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <button
            type="button"
            className="nv-btn nv-btn--ghost nv-btn--sm"
            onClick={() => setPage("path")}
          >
            <ArrowLeft size={14} />
            <span>Learning Path</span>
          </button>

          <LanguageBadge language={activeLanguage} size="sm" />
        </div>

        <AnimatedProgressBar value={learnProgress} label="Vocabulary warm-up progress" />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div className="nv-eyebrow">
              {langMeta.name.toUpperCase()} · {lesson.level.toUpperCase()}
            </div>
            <h1 className="nv-page-title">{lesson.title}</h1>
            <p className="nv-page-subtitle">Review these core expressions before the quiz.</p>
          </div>
          <span className="nv-xp-chip">Up to +{lesson.maxXP} XP</span>
        </div>

        <GlassCard style={{ textAlign: "center", padding: "36px 24px" }}>
          <div className="nv-eyebrow">
            TERM {wordIndex + 1} OF {lesson.vocabulary.length}
          </div>

          <div
            style={{
              fontSize: "clamp(34px, 5vw, 52px)",
              fontWeight: 700,
              margin: "22px 0 8px",
              letterSpacing: "-0.02em",
            }}
          >
            {word.jp}
          </div>
          <div style={{ fontSize: 16, color: "var(--accent-strong)", fontWeight: 600 }}>
            {word.romaji}
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, margin: "12px 0 22px" }}>
            {word.meaning}
          </div>

          <SpeakButton text={word.jp} language={activeLanguage} rate={speechRate} />

          <div
            style={{
              marginTop: 28,
              paddingTop: 18,
              borderTop: "1px solid var(--border-glass)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Card {wordIndex + 1} of {lesson.vocabulary.length}
            </span>
            <button type="button" className="nv-btn nv-btn--primary" onClick={nextWord}>
              <span>
                {wordIndex === lesson.vocabulary.length - 1 ? "Quick Review" : "Next Card"}
              </span>
              <ArrowRight size={15} />
            </button>
          </div>
        </GlassCard>
      </section>
    );
  }

  if (mode === "practice") {
    return (
      <section className="nv-page" style={{ maxWidth: 820, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button
            type="button"
            className="nv-btn nv-btn--ghost nv-btn--sm"
            onClick={() => setPage("path")}
          >
            <ArrowLeft size={14} />
            <span>Learning Path</span>
          </button>
          <span className="nv-tag nv-tag--accent">Quick Recap</span>
        </div>

        <GlassCard>
          <div className="nv-eyebrow">SUMMARY CHECK</div>
          <h2 className="nv-panel-title" style={{ fontSize: 22, marginBottom: 16 }}>
            Ready for the {lesson.title} quiz?
          </h2>

          <div className="nv-grid-2">
            {lesson.vocabulary.map((word) => (
              <div
                key={word.jp}
                className="nv-glass-subcard"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
              >
                <div>
                  <strong style={{ display: "block", fontSize: 18 }}>{word.jp}</strong>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {word.romaji} · {word.meaning}
                  </span>
                </div>
                <SpeakButton text={word.jp} language={activeLanguage} rate={speechRate} compact />
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 22,
              paddingTop: 18,
              borderTop: "1px solid var(--border-glass)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              {questions.length} questions · +25 XP per correct answer
            </span>
            <button
              type="button"
              className="nv-btn nv-btn--primary"
              onClick={() => setMode("quiz")}
            >
              <span>Start Quiz</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </GlassCard>
      </section>
    );
  }

  const quizProgress = Math.round(((current + (answered ? 1 : 0)) / questions.length) * 100);

  return (
    <section className="nv-page" style={{ maxWidth: 820, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button
          type="button"
          className="nv-btn nv-btn--ghost nv-btn--sm"
          onClick={() => setPage("path")}
        >
          <ArrowLeft size={14} />
          <span>Learning Path</span>
        </button>

        <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>
          Question {current + 1} / {questions.length}
        </span>
      </div>

      <AnimatedProgressBar value={quizProgress} label="Quiz progress" tone="success" />

      <GlassCard>
        <div className="nv-eyebrow">
          <Sparkles size={12} />
          <span>{lesson.title}</span>
        </div>

        <h2 style={{ margin: "10px 0 22px", fontSize: "clamp(20px, 3vw, 26px)", lineHeight: 1.35 }}>
          {question.question}
        </h2>

        <div className="nv-answer-grid">
          {question.options.map((option, idx) => {
            const isSelected = selected === option;
            const isRightOption = option === question.answer;
            let stateClass = "";
            if (answered) {
              if (isRightOption) stateClass = "is-correct";
              else if (isSelected) stateClass = "is-incorrect";
            }

            return (
              <button
                key={option}
                type="button"
                disabled={answered}
                className={`nv-answer-option ${stateClass}`}
                onClick={() => chooseAnswer(option)}
              >
                <span className="nv-answer-key">{String.fromCharCode(65 + idx)}</span>
                <span style={{ flex: 1, fontWeight: 500 }}>{option}</span>
                {answered && isRightOption && <Check size={16} style={{ color: "var(--success)" }} />}
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={`nv-alert ${correct ? "nv-alert--success" : "nv-alert--danger"}`}
            style={{ marginTop: 18 }}
          >
            <div>
              <strong style={{ display: "block", marginBottom: 3 }}>
                {correct ? "Correct (+25 XP)" : "Not quite"}
              </strong>
              <span>{question.explanation}</span>
            </div>
          </div>
        )}

        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: "1px solid var(--border-glass)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {answered ? "Ready for next step" : "Select an option"}
          </span>
          <button
            type="button"
            className="nv-btn nv-btn--primary"
            disabled={!answered}
            onClick={nextQuestion}
          >
            <span>{current === questions.length - 1 ? "Finish Lesson" : "Next Question"}</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </GlassCard>
    </section>
  );
}
