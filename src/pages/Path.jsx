import React, { useState } from "react";
import { BookOpen, Check, Clock, Lock, Play, RotateCcw, Sparkles } from "lucide-react";
import { getLanguageMeta } from "../data/curriculum";
import { computeLanguageStats } from "../utils/achievements";
import { AnimatedProgressBar, GlassCard, LanguageBadge } from "../components/GlassUI";

const TRACK_FILTERS = ["All", "Beginner", "Elementary", "Intermediate", "Advanced"];

export default function Path({ setPage, openLesson, state }) {
  const [levelFilter, setLevelFilter] = useState("All");
  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);

  const { lessons, completedLessons, lessonPct, recommendedLesson } = computeLanguageStats(
    state,
    activeLanguage
  );

  const visibleLessons =
    levelFilter === "All"
      ? lessons
      : lessons.filter((l) => l.level.toLowerCase() === levelFilter.toLowerCase());

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <BookOpen size={13} />
            <span>STRUCTURED CURRICULUM</span>
          </div>
          <h1 className="nv-page-title">{langMeta.name} Learning Path</h1>
          <p className="nv-page-subtitle">
            Master foundational vocabulary, practical sentence patterns, and real-world phrasing
            step by step.
          </p>
        </div>

        <LanguageBadge language={activeLanguage} showNative />
      </div>

      {/* PROGRESS OVERVIEW */}
      <GlassCard>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
            marginBottom: 14,
          }}
        >
          <div>
            <span className="nv-eyebrow">PATH COMPLETION</span>
            <h2 className="nv-panel-title">
              {completedLessons.length} of {lessons.length} lessons completed
            </h2>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <strong style={{ fontSize: 26, letterSpacing: "-0.02em" }}>{lessonPct}%</strong>
            <button
              type="button"
              className="nv-btn nv-btn--primary nv-btn--sm"
              onClick={() => openLesson?.(recommendedLesson.id)}
            >
              <Play size={14} />
              <span>Continue Lesson {recommendedLesson.id}</span>
            </button>
          </div>
        </div>

        <AnimatedProgressBar value={lessonPct} label="Curriculum completion" tone="success" />
      </GlassCard>

      {/* LEVEL FILTER */}
      <div className="nv-pill-tabs" role="tablist" aria-label="Filter lessons by level">
        {TRACK_FILTERS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            role="tab"
            aria-selected={levelFilter === lvl}
            className={`nv-pill-tab ${levelFilter === lvl ? "is-active" : ""}`}
            onClick={() => setLevelFilter(lvl)}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* LESSON NODES */}
      <div className="nv-path-list">
        {visibleLessons.map((lesson) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isCurrent = lesson.id === recommendedLesson.id && !isCompleted;
          const isLocked = lesson.id > recommendedLesson.id && !isCompleted;

          return (
            <div
              key={lesson.id}
              className={`nv-lesson-row ${
                isCompleted ? "is-complete" : isCurrent ? "is-current" : isLocked ? "is-locked" : ""
              }`}
            >
              <div className="nv-lesson-node" aria-hidden="true">
                {isCompleted ? (
                  <Check size={18} />
                ) : isLocked ? (
                  <Lock size={16} />
                ) : (
                  lesson.id
                )}
              </div>

              <div className="nv-lesson-meta">
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span
                    className={`nv-tag ${
                      isCompleted
                        ? "nv-tag--success"
                        : isCurrent
                        ? "nv-tag--accent"
                        : ""
                    }`}
                  >
                    {isCompleted ? "Completed" : isCurrent ? "Up Next" : "Locked"}
                  </span>
                  <span className="nv-tag">{lesson.level}</span>
                </div>

                <h3>{lesson.title}</h3>
                <p>{lesson.subtitle}</p>

                <div className="nv-lesson-tags">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Clock size={12} />
                    {lesson.duration}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Sparkles size={12} />
                    +{lesson.xp} XP
                  </span>
                  <span>{lesson.vocabulary.length} key terms</span>
                </div>
              </div>

              <button
                type="button"
                className={`nv-btn ${
                  isCurrent ? "nv-btn--primary" : isCompleted ? "nv-btn--secondary" : "nv-btn--ghost"
                }`}
                disabled={isLocked}
                onClick={() => {
                  if (isLocked) return;
                  if (typeof openLesson === "function") {
                    openLesson(lesson.id);
                  } else {
                    setPage("lesson");
                  }
                }}
              >
                {isCompleted ? (
                  <>
                    <RotateCcw size={14} />
                    <span>Review</span>
                  </>
                ) : isCurrent ? (
                  <>
                    <Play size={14} />
                    <span>Start</span>
                  </>
                ) : (
                  <>
                    <Lock size={14} />
                    <span>Locked</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
