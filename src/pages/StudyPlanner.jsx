import React, { useState } from "react";
import { CalendarClock, CheckCircle2, Plus, Sparkles, Trash2 } from "lucide-react";
import { getLanguageMeta } from "../data/curriculum";
import { useNovaraStore } from "../store/useNovaraStore";
import { buildAdaptivePlan } from "../utils/adaptiveEngine";
import { GlassCard, GlassDropdown, LanguageBadge } from "../components/GlassUI";

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FOCUS_AREAS = [
  { id: "lessons", label: "Lessons" },
  { id: "vocab", label: "SRS Vocabulary" },
  { id: "grammar", label: "Grammar" },
  { id: "speaking", label: "Speaking" },
  { id: "listening", label: "Listening" },
  { id: "conversation", label: "Roleplay" },
];

export default function StudyPlanner({ setPage, openLesson }) {
  const {
    state,
    updateProfile,
    updateStudyPlan,
    addCustomStudySession,
    toggleStudySession,
    removeStudySession,
  } = useNovaraStore();

  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const dailyGoal = state?.profile?.dailyGoal || 15;
  const plan = state?.studyPlan || {
    weeklyTargetDays: 5,
    preferredDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    focusAreas: ["lessons", "vocab", "grammar", "speaking"],
    customSessions: [],
  };

  const adaptive = buildAdaptivePlan(state, activeLanguage);

  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionMinutes, setSessionMinutes] = useState(15);
  const [sessionModule, setSessionModule] = useState("tutor");

  function toggleDay(day) {
    const current = plan.preferredDays || [];
    const next = current.includes(day) ? current.filter((d) => d !== day) : [...current, day];
    updateStudyPlan({
      preferredDays: next,
      weeklyTargetDays: Math.max(1, next.length),
    });
  }

  function toggleFocus(id) {
    const current = plan.focusAreas || [];
    const next = current.includes(id) ? current.filter((f) => f !== id) : [...current, id];
    if (next.length === 0) return;
    updateStudyPlan({ focusAreas: next });
  }

  function handleAddSession(e) {
    e.preventDefault();
    if (!sessionTitle.trim()) return;
    addCustomStudySession({
      title: sessionTitle,
      minutes: sessionMinutes,
      targetPage: sessionModule,
      language: activeLanguage,
    });
    setSessionTitle("");
  }

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <CalendarClock size={13} />
            <span>INTELLIGENT SCHEDULE</span>
          </div>
          <h1 className="nv-page-title">AI Study Planner</h1>
          <p className="nv-page-subtitle">
            Calibrate daily study goals, build your weekly schedule, track revision reminders, and
            sequence adaptive {langMeta.name} sessions.
          </p>
        </div>

        <LanguageBadge language={activeLanguage} showNative />
      </div>

      {/* DAILY GOAL & WEEKLY SCHEDULE */}
      <div className="nv-grid-2">
        <GlassCard>
          <div className="nv-eyebrow">DAILY GOAL & PACE</div>
          <h2 className="nv-panel-title" style={{ marginBottom: 14 }}>
            Goal & Focus Pillars
          </h2>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Daily study target</span>
            <GlassDropdown
              value={dailyGoal}
              options={[
                { value: 5, label: "5 min / day" },
                { value: 15, label: "15 min / day" },
                { value: 30, label: "30 min / day" },
                { value: 60, label: "60 min / day" },
              ]}
              onChange={(val) => updateProfile({ dailyGoal: val })}
              ariaLabel="Daily study goal"
              align="right"
            />
          </div>

          <div className="nv-eyebrow" style={{ marginBottom: 8 }}>
            PREFERRED STUDY DAYS ({plan.preferredDays?.length || 0} DAYS/WEEK)
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
            {WEEK_DAYS.map((day) => {
              const active = (plan.preferredDays || []).includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  className={`nv-btn nv-btn--xs ${active ? "nv-btn--primary" : "nv-btn--secondary"}`}
                  onClick={() => toggleDay(day)}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="nv-eyebrow" style={{ marginBottom: 8 }}>
            ACTIVE SKILL FOCUS
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {FOCUS_AREAS.map((area) => {
              const active = (plan.focusAreas || []).includes(area.id);
              return (
                <button
                  key={area.id}
                  type="button"
                  className={`nv-btn nv-btn--xs ${active ? "nv-btn--primary" : "nv-btn--secondary"}`}
                  onClick={() => toggleFocus(area.id)}
                >
                  {area.label}
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* REVISION REMINDERS */}
        <GlassCard>
          <div className="nv-eyebrow">REVISION QUEUE</div>
          <h2 className="nv-panel-title" style={{ marginBottom: 14 }}>
            Due Revisions & Recommended Sequence
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {adaptive.recommendations.map((rec, idx) => (
              <div
                key={rec.id}
                className="nv-glass-subcard"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}
              >
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: 11, color: "var(--accent-strong)", fontWeight: 700 }}>
                    STEP {idx + 1} · {rec.category.toUpperCase()}
                  </span>
                  <strong style={{ display: "block", fontSize: 13 }}>{rec.title}</strong>
                  <small style={{ color: "var(--text-muted)" }}>{rec.reason}</small>
                </div>
                <button
                  type="button"
                  className="nv-btn nv-btn--secondary nv-btn--xs"
                  onClick={() => (rec.lessonId ? openLesson(rec.lessonId) : setPage(rec.page))}
                >
                  Start
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* CUSTOM STUDY SESSIONS */}
      <GlassCard>
        <div className="nv-eyebrow">
          <Sparkles size={12} />
          <span>CUSTOM STUDY SESSIONS</span>
        </div>
        <h2 className="nv-panel-title" style={{ marginBottom: 14 }}>
          Plan Your Next Session
        </h2>

        <form
          onSubmit={handleAddSession}
          style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}
        >
          <input
            className="nv-input"
            style={{ flex: "1 1 220px" }}
            placeholder={`e.g., 15-min ${langMeta.name} café roleplay`}
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            required
          />
          <GlassDropdown
            value={sessionMinutes}
            options={[
              { value: 10, label: "10 min" },
              { value: 15, label: "15 min" },
              { value: 25, label: "25 min" },
              { value: 45, label: "45 min" },
            ]}
            onChange={setSessionMinutes}
            ariaLabel="Session duration"
          />
          <GlassDropdown
            value={sessionModule}
            options={[
              { value: "tutor", label: "AI Tutor" },
              { value: "conversation", label: "Roleplay" },
              { value: "vocab", label: "Vocabulary SRS" },
              { value: "grammar", label: "Grammar Studio" },
              { value: "pronunciation", label: "Pronunciation" },
              { value: "listening", label: "Listening" },
            ]}
            onChange={setSessionModule}
            ariaLabel="Target workspace"
          />
          <button type="submit" className="nv-btn nv-btn--primary">
            <Plus size={14} />
            <span>Add Session</span>
          </button>
        </form>

        {(plan.customSessions || []).length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
            No custom study sessions scheduled yet. Add one above to organize your week.
          </p>
        ) : (
          <div className="nv-activity-list">
            {plan.customSessions.map((item) => (
              <div key={item.id} className="nv-activity-row">
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <button
                    type="button"
                    className="nv-icon-btn"
                    style={{ width: 30, height: 30, flexBasis: 30 }}
                    onClick={() => toggleStudySession(item.id)}
                    aria-label="Toggle completed"
                  >
                    <CheckCircle2
                      size={15}
                      style={{ color: item.completed ? "var(--success)" : "var(--text-muted)" }}
                    />
                  </button>
                  <div style={{ minWidth: 0, opacity: item.completed ? 0.6 : 1 }}>
                    <strong style={{ textDecoration: item.completed ? "line-through" : "none" }}>
                      {item.title}
                    </strong>
                    <small>
                      {item.language} · {item.minutes} min
                    </small>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="nv-btn nv-btn--secondary nv-btn--xs"
                    onClick={() => setPage(item.targetPage || "home")}
                  >
                    Launch
                  </button>
                  <button
                    type="button"
                    className="nv-icon-btn"
                    style={{ width: 28, height: 28, flexBasis: 28 }}
                    onClick={() => removeStudySession(item.id)}
                    aria-label="Delete session"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </section>
  );
}
