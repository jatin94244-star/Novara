import React from "react";
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  MessagesSquare,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { getLanguageMeta } from "../data/curriculum";
import { todayKey } from "../store/useNovaraStore";
import { buildAdaptivePlan } from "../utils/adaptiveEngine";
import {
  computeAchievements,
  computeLanguageStats,
  computeLevel,
  getWeeklyChartData,
} from "../utils/achievements";
import { AnimatedProgressBar, GlassCard, LanguageBadge } from "../components/GlassUI";
import StatCard from "../components/StatCard";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function formatRelativeTime(timestamp) {
  const diffMin = Math.max(0, Math.round((Date.now() - timestamp) / 60_000));
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.round(diffHours / 24)}d ago`;
}

export default function Home({ state, setPage, openLesson }) {
  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const userName = state?.profile?.name?.trim();
  const dailyGoal = state?.profile?.dailyGoal || 15;
  const currentProficiency = state?.profile?.levels?.[activeLanguage] || "beginner";

  const { level, currentLevelXP, percentage: levelPct } = computeLevel(state?.xp || 0);
  const {
    lessons,
    completedLessons,
    lessonPct,
    overallPct,
    recommendedLesson,
  } = computeLanguageStats(state, activeLanguage);

  const adaptive = buildAdaptivePlan(state, activeLanguage);
  const weeklyData = getWeeklyChartData(state?.weeklyActivity);
  const maxWeekXp = Math.max(40, ...weeklyData.map((d) => d.xp));
  const todayXp = weeklyData[weeklyData.length - 1]?.xp || 0;
  const todayMinutes = Math.round((weeklyData[weeklyData.length - 1]?.seconds || 0) / 60);
  const recentActivity = Array.isArray(state?.activityLog) ? state.activityLog.slice(0, 5) : [];

  const achievements = computeAchievements(state);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const todayChallengePrefix = `${todayKey()}:${activeLanguage}:`;
  const todayChallengesDone = (state?.dailyChallenges?.completedKeys || []).filter((k) =>
    k.startsWith(todayChallengePrefix)
  ).length;

  return (
    <section className="nv-page">
      {/* HERO & CONTINUE LEARNING */}
      <GlassCard className="nv-hero">
        <div className="nv-hero-copy">
          <div className="nv-eyebrow">
            <Sparkles size={13} />
            <span>NOVARA 2.0 ECOSYSTEM</span>
          </div>

          <h1 className="nv-hero-title">
            {getGreeting()}
            {userName ? `, ${userName}` : ""}. Ready for {langMeta.name}?
          </h1>

          <p className="nv-page-subtitle">
            Proficiency:{" "}
            <strong style={{ textTransform: "capitalize", color: "var(--text-primary)" }}>
              {currentProficiency}
            </strong>{" "}
            · Adaptive focus:{" "}
            <strong style={{ textTransform: "capitalize", color: "var(--accent-strong)" }}>
              {adaptive.recommendedDifficulty}
            </strong>
            . {adaptive.difficultyReason}
          </p>

          <div className="nv-hero-actions">
            <button
              type="button"
              className="nv-btn nv-btn--primary"
              onClick={() => openLesson?.(recommendedLesson.id)}
            >
              <span>Continue: {recommendedLesson.title}</span>
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              className="nv-btn nv-btn--secondary"
              onClick={() => setPage("tutor")}
            >
              <Sparkles size={15} />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>

        <div className="nv-hero-focus">
          <div className="nv-hero-focus-head">
            <LanguageBadge language={activeLanguage} showNative />
            <span className="nv-tag nv-tag--accent">Level {level}</span>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
              <span style={{ color: "var(--text-secondary)" }}>Overall {langMeta.name} progress</span>
              <strong>{overallPct}%</strong>
            </div>
            <AnimatedProgressBar value={overallPct} label="Overall language progress" />
          </div>

          <div
            className="nv-glass-subcard"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              padding: "11px 13px",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <span className="nv-eyebrow">DAILY AI CHALLENGE</span>
              <strong style={{ display: "block", fontSize: 13, marginTop: 3 }}>
                {todayChallengesDone > 0
                  ? `${todayChallengesDone} completed today`
                  : `Today's ${langMeta.name} challenge ready`}
              </strong>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                6 skill categories · +30 XP per challenge
              </span>
            </div>
            <button
              type="button"
              className="nv-btn nv-btn--secondary nv-btn--sm"
              onClick={() => setPage("challenge")}
            >
              <Zap size={13} />
              <span>{todayChallengesDone > 0 ? "More" : "Play"}</span>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* KEY METRICS */}
      <div className="nv-stats-grid">
        <StatCard
          label="Total XP"
          value={state?.xp ?? 0}
          meta={`Level ${level} · ${currentLevelXP}/100 to Lv.${level + 1}`}
          icon={<Sparkles size={18} />}
        />
        <StatCard
          label="Learning Streak"
          value={`${state?.streak ?? 0} days`}
          meta={`${todayMinutes}/${dailyGoal} min studied today`}
          icon={<Flame size={18} />}
        />
        <StatCard
          label="Today's XP"
          value={`+${todayXp} XP`}
          meta={`${adaptive.dueWords.length} SRS words due`}
          icon={<Target size={18} />}
        />
        <StatCard
          label="Milestones"
          value={`${unlockedCount}/${achievements.length}`}
          meta={`${completedLessons.length}/${lessons.length} lessons (${lessonPct}%)`}
          icon={<Trophy size={18} />}
        />
      </div>

      {/* ADAPTIVE LEARNING RECOMMENDATIONS */}
      <GlassCard>
        <div className="nv-panel-head">
          <div>
            <div className="nv-eyebrow">
              <Brain size={12} />
              <span>ADAPTIVE LEARNING ENGINE</span>
            </div>
            <h2 className="nv-panel-title">Explainable Next Steps for {langMeta.name}</h2>
          </div>
          <button
            type="button"
            className="nv-btn nv-btn--ghost nv-btn--sm"
            onClick={() => setPage("planner")}
          >
            Study Planner
          </button>
        </div>

        <div className="nv-grid-2">
          {adaptive.recommendations.map((rec) => (
            <div
              key={rec.id}
              className="nv-glass-subcard"
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <span
                    className={`nv-tag ${
                      rec.priority === "High"
                        ? "nv-tag--warning"
                        : rec.priority === "Medium"
                        ? "nv-tag--accent"
                        : ""
                    }`}
                  >
                    {rec.priority}
                  </span>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{rec.category}</span>
                </div>
                <strong style={{ display: "block", fontSize: 14 }}>{rec.title}</strong>
                <span style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>
                  {rec.reason}
                </span>
              </div>
              <button
                type="button"
                className="nv-btn nv-btn--secondary nv-btn--sm"
                onClick={() => (rec.lessonId ? openLesson(rec.lessonId) : setPage(rec.page))}
              >
                {rec.actionLabel}
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* ANALYTICS & RECENT ACTIVITY */}
      <div className="nv-dashboard-grid">
        <GlassCard>
          <div className="nv-panel-head">
            <div>
              <div className="nv-eyebrow">
                <TrendingUp size={12} />
                <span>WEEKLY ACTIVITY</span>
              </div>
              <h2 className="nv-panel-title">7-Day XP & Consistency</h2>
            </div>
            <button
              type="button"
              className="nv-btn nv-btn--ghost nv-btn--sm"
              onClick={() => setPage("analytics")}
            >
              <span>Full analytics</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="nv-chart-bars">
            {weeklyData.map((day) => {
              const heightPct = day.xp > 0 ? Math.max(14, Math.round((day.xp / maxWeekXp) * 100)) : 6;
              return (
                <div className="nv-chart-col" key={day.key} title={`${day.day}: ${day.xp} XP`}>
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

          <div
            style={{
              marginTop: 14,
              paddingTop: 12,
              borderTop: "1px solid var(--border-glass)",
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
              fontSize: 12,
              color: "var(--text-muted)",
            }}
          >
            <span>Level {level} ({levelPct}%)</span>
            <span>
              Total tracked time: {Math.floor((state?.totalStudySeconds || 0) / 60)} min
            </span>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="nv-panel-head">
            <div>
              <div className="nv-eyebrow">
                <Clock size={12} />
                <span>RECENT ACTIVITIES</span>
              </div>
              <h2 className="nv-panel-title">Learning Feed</h2>
            </div>
            <button
              type="button"
              className="nv-btn nv-btn--ghost nv-btn--sm"
              onClick={() => setPage("path")}
            >
              Lessons
            </button>
          </div>

          {recentActivity.length === 0 ? (
            <div className="nv-glass-subcard" style={{ textAlign: "center", padding: "28px 16px" }}>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
                No activities logged yet.
              </p>
              <p style={{ margin: "6px 0 14px", fontSize: 12, color: "var(--text-muted)" }}>
                Every lesson, SRS review, speaking drill, and AI session updates this feed live.
              </p>
              <button
                type="button"
                className="nv-btn nv-btn--secondary nv-btn--sm"
                onClick={() => openLesson?.(recommendedLesson.id)}
              >
                Start Lesson {recommendedLesson.id}
              </button>
            </div>
          ) : (
            <div className="nv-activity-list">
              {recentActivity.map((item) => (
                <div className="nv-activity-row" key={item.id}>
                  <div style={{ minWidth: 0 }}>
                    <strong>{item.title}</strong>
                    <small>
                      {item.language} · {formatRelativeTime(item.at)}
                    </small>
                  </div>
                  {item.xp > 0 && <span className="nv-xp-chip">+{item.xp} XP</span>}
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* QUICK STUDIO ACCESS */}
      <div className="nv-quick-grid">
        <button type="button" className="nv-quick-card" onClick={() => setPage("tutor")}>
          <div className="nv-stat-icon">
            <Sparkles size={18} />
          </div>
          <div>
            <strong>AI Tutor</strong>
            <small>5-part structured {langMeta.name} coaching</small>
          </div>
          <ArrowRight size={16} className="nv-quick-arrow" />
        </button>

        <button type="button" className="nv-quick-card" onClick={() => setPage("conversation")}>
          <div className="nv-stat-icon">
            <MessagesSquare size={18} />
          </div>
          <div>
            <strong>AI Roleplay</strong>
            <small>Live character dialogues in {langMeta.name}</small>
          </div>
          <ArrowRight size={16} className="nv-quick-arrow" />
        </button>

        <button type="button" className="nv-quick-card" onClick={() => setPage("vocab")}>
          <div className="nv-stat-icon">
            <Layers size={18} />
          </div>
          <div>
            <strong>Smart Vocabulary (SRS)</strong>
            <small>{adaptive.dueWords.length} cards scheduled for review</small>
          </div>
          <ArrowRight size={16} className="nv-quick-arrow" />
        </button>
      </div>
    </section>
  );
}
