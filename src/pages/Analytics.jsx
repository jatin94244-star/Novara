import React, { useState } from "react";
import { Award, BarChart3, CheckCircle2, Clock, Flame, Info, Lock, Sparkles, Trophy } from "lucide-react";
import { getLanguageMeta } from "../data/curriculum";
import {
  computeAchievements,
  computeLanguageStats,
  computeLevel,
  getWeeklyChartData,
} from "../utils/achievements";
import { AnimatedProgressBar, GlassCard, LanguageBadge } from "../components/GlassUI";
import StatCard from "../components/StatCard";

function getMonthlyDays(weeklyActivity = {}) {
  const days = [];
  const now = new Date();
  for (let offset = 29; offset >= 0; offset -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const entry = weeklyActivity?.[key] || { xp: 0, sessions: 0, seconds: 0 };
    days.push({ key, xp: entry.xp || 0, sessions: entry.sessions || 0 });
  }
  return days;
}

export default function Analytics({ state }) {
  const [range, setRange] = useState("7d");
  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);

  const { level, currentLevelXP, percentage: levelPct } = computeLevel(state?.xp || 0);
  const {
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
  } = computeLanguageStats(state, activeLanguage);

  const weeklyData = getWeeklyChartData(state?.weeklyActivity);
  const monthlyData = getMonthlyDays(state?.weeklyActivity);
  const activeDays30 = monthlyData.filter((d) => d.xp > 0 || d.sessions > 0).length;
  const consistencyPct = Math.round((activeDays30 / 30) * 100);

  const quizzes = (state?.quizHistory || []).filter((q) => q.language === activeLanguage);
  const avgQuizAcc = quizzes.length
    ? Math.round(quizzes.reduce((s, q) => s + (q.accuracy || 0), 0) / quizzes.length)
    : null;

  const grammarQuizzes = quizzes.filter((q) => q.kind === "grammar");
  const avgGrammarAcc = grammarQuizzes.length
    ? Math.round(grammarQuizzes.reduce((s, q) => s + (q.accuracy || 0), 0) / grammarQuizzes.length)
    : null;

  const speakingAttempts = (state?.speakingHistory || []).filter((s) => s.language === activeLanguage);
  const listeningAttempts = (state?.listeningHistory || []).filter((l) => l.language === activeLanguage);

  const totalMinutesMeasured = Math.floor((state?.totalStudySeconds || 0) / 60);
  const totalSessionsMeasured = Object.values(state?.weeklyActivity || {}).reduce(
    (sum, d) => sum + (d?.sessions || 0),
    0
  );
  const estimatedActiveMinutes = totalMinutesMeasured > 0 ? totalMinutesMeasured : totalSessionsMeasured * 3;

  const achievements = computeAchievements(state);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const maxWeekXp = Math.max(40, ...weeklyData.map((d) => d.xp));
  const maxMonthXp = Math.max(40, ...monthlyData.map((d) => d.xp));

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <BarChart3 size={13} />
            <span>MEASURED ANALYTICS & ACHIEVEMENTS</span>
          </div>
          <h1 className="nv-page-title">Learning Analytics</h1>
          <p className="nv-page-subtitle">
            Detailed telemetry for {langMeta.name} — separating directly measured records from
            session estimates.
          </p>
        </div>

        <LanguageBadge language={activeLanguage} showNative />
      </div>

      {/* MEASURED VS ESTIMATED TRANSPARENCY NOTE */}
      <div className="nv-alert">
        <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: "var(--accent-strong)" }} />
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
          <strong>Data Integrity:</strong> Lesson counts, XP, quiz accuracy, grammar checks,
          listening scores, and speaking text-match sessions are <strong>directly measured</strong>{" "}
          from your actions. Active study time records every 30s while NOVARA is open (labeled
          estimated if inferred from session count).
        </span>
      </div>

      {/* SUMMARY STATS */}
      <div className="nv-stats-grid">
        <StatCard
          label="Measured Study Time"
          value={totalMinutesMeasured > 0 ? `${totalMinutesMeasured} min` : `~${estimatedActiveMinutes} min`}
          meta={totalMinutesMeasured > 0 ? "Measured in-app timer" : "Estimated from sessions"}
          icon={<Clock size={18} />}
        />
        <StatCard
          label="Quiz / Grammar Accuracy"
          value={avgQuizAcc !== null ? `${avgQuizAcc}%` : "No quizzes yet"}
          meta={
            avgGrammarAcc !== null
              ? `Grammar avg: ${avgGrammarAcc}%`
              : `${quizzes.length} scored assessments`
          }
          icon={<CheckCircle2 size={18} />}
        />
        <StatCard
          label="Speaking & Listening"
          value={`${speakingAttempts.length + listeningAttempts.length} runs`}
          meta={`${speakingAttempts.length} speaking · ${listeningAttempts.length} listening`}
          icon={<Sparkles size={18} />}
        />
        <StatCard
          label="30-Day Consistency"
          value={`${consistencyPct}%`}
          meta={`${activeDays30}/30 active days · ${state?.streak ?? 0}d streak`}
          icon={<Flame size={18} />}
        />
      </div>

      {/* LEVEL PROGRESSION */}
      <GlassCard>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 14,
            flexWrap: "wrap",
            marginBottom: 12,
          }}
        >
          <div>
            <span className="nv-eyebrow">XP PROGRESSION</span>
            <h2 className="nv-panel-title">
              Level {level} · {state?.xp ?? 0} Total XP
            </h2>
          </div>
          <span className="nv-xp-chip">{currentLevelXP} / 100 XP to Level {level + 1}</span>
        </div>
        <AnimatedProgressBar value={levelPct} label="Level progress" />
      </GlassCard>

      {/* WEEKLY / MONTHLY CHART + SKILL BREAKDOWN */}
      <div className="nv-grid-2">
        <GlassCard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 10 }}>
            <div>
              <div className="nv-eyebrow">ACTIVITY WINDOW</div>
              <h2 className="nv-panel-title">
                {range === "7d" ? "Weekly XP Activity" : "30-Day XP Trend"}
              </h2>
            </div>
            <div className="nv-pill-tabs">
              <button
                type="button"
                className={`nv-pill-tab ${range === "7d" ? "is-active" : ""}`}
                onClick={() => setRange("7d")}
              >
                7 Days
              </button>
              <button
                type="button"
                className={`nv-pill-tab ${range === "30d" ? "is-active" : ""}`}
                onClick={() => setRange("30d")}
              >
                30 Days
              </button>
            </div>
          </div>

          {range === "7d" ? (
            <div className="nv-chart-bars">
              {weeklyData.map((day) => {
                const heightPct = day.xp > 0 ? Math.max(14, Math.round((day.xp / maxWeekXp) * 100)) : 6;
                return (
                  <div className="nv-chart-col" key={day.key}>
                    <span className="nv-chart-val">{day.xp}</span>
                    <div className="nv-chart-bar-wrap">
                      <div
                        className={`nv-chart-bar ${day.isToday ? "is-today" : ""}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className={`nv-chart-day ${day.isToday ? "is-today" : ""}`}>
                      {day.day}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(10, minmax(0, 1fr))",
                gap: 6,
                paddingTop: 8,
              }}
            >
              {monthlyData.map((d) => {
                const intensity = d.xp > 0 ? Math.min(1, 0.25 + d.xp / maxMonthXp) : 0;
                return (
                  <div
                    key={d.key}
                    title={`${d.key}: ${d.xp} XP (${d.sessions} sessions)`}
                    style={{
                      height: 30,
                      borderRadius: 8,
                      border: "1px solid var(--border-glass)",
                      background:
                        intensity > 0
                          ? `rgba(139, 110, 255, ${intensity.toFixed(2)})`
                          : "var(--glass-input)",
                    }}
                  />
                );
              })}
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <div className="nv-eyebrow">{langMeta.name.toUpperCase()} BREAKDOWN</div>
          <h2 className="nv-panel-title" style={{ marginBottom: 16 }}>
            Measured Progress ({overallPct}%)
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <strong>Lessons Completed</strong>
                <span style={{ color: "var(--text-muted)" }}>
                  {completedLessons.length}/{lessons.length} ({lessonPct}%)
                </span>
              </div>
              <AnimatedProgressBar value={lessonPct} tone="success" />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <strong>Vocabulary Mastered</strong>
                <span style={{ color: "var(--text-muted)" }}>
                  {masteredVocab.length}/{vocab.length} ({vocabPct}%)
                </span>
              </div>
              <AnimatedProgressBar value={vocabPct} tone="success" />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <strong>Grammar Studied</strong>
                <span style={{ color: "var(--text-muted)" }}>
                  {completedGrammar.length}/{grammar.length} ({grammarPct}%)
                </span>
              </div>
              <AnimatedProgressBar value={grammarPct} tone="success" />
            </div>
          </div>
        </GlassCard>
      </div>

      {/* ACHIEVEMENTS */}
      <GlassCard>
        <div className="nv-eyebrow">
          <Award size={12} />
          <span>ACHIEVEMENTS ({unlockedCount}/{achievements.length})</span>
        </div>
        <h2 className="nv-panel-title" style={{ marginBottom: 16 }}>
          Badges & Milestones
        </h2>

        <div className="nv-grid-3">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className="nv-glass-subcard"
              style={{
                borderColor: badge.unlocked ? "var(--accent-border)" : "var(--border-glass)",
                background: badge.unlocked ? "var(--accent-soft)" : "var(--glass-input)",
                opacity: badge.unlocked ? 1 : 0.72,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span className={`nv-tag ${badge.unlocked ? "nv-tag--success" : ""}`}>
                  {badge.unlocked ? "Unlocked" : "In Progress"}
                </span>
                {badge.unlocked ? (
                  <Trophy size={16} style={{ color: "var(--accent-strong)" }} />
                ) : (
                  <Lock size={15} style={{ color: "var(--text-muted)" }} />
                )}
              </div>
              <strong style={{ display: "block", fontSize: 14 }}>{badge.title}</strong>
              <p style={{ margin: "4px 0 10px", fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5 }}>
                {badge.description}
              </p>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)" }}>
                {badge.progress}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>
    </section>
  );
}
