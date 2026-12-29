import React, { useEffect, useRef, useState } from "react";
import { Check, Plus, Sparkles, Trash2, Trophy, User } from "lucide-react";
import { LANGUAGES, LEVELS, getLanguageMeta } from "../data/curriculum";
import { computeAchievements, computeLanguageStats, computeLevel } from "../utils/achievements";
import { GlassCard, GlassDropdown, LanguageBadge } from "../components/GlassUI";

const NATIVE_OPTIONS = [
  { value: "English", label: "English", badge: "EN" },
  { value: "Hindi", label: "Hindi", badge: "HI" },
  { value: "Japanese", label: "Japanese", badge: "JA" },
  { value: "Korean", label: "Korean", badge: "KO" },
  { value: "Spanish", label: "Spanish", badge: "ES" },
];

const DAILY_GOALS = [
  { value: 5, label: "5 min / day" },
  { value: 15, label: "15 min / day" },
  { value: 30, label: "30 min / day" },
  { value: 60, label: "60 min / day" },
];

export default function Profile({
  state,
  updateProfile,
  setLanguages,
  removeLanguage,
  setActiveLanguage,
}) {
  const safeState = state || {};
  const profile = safeState.profile || {};
  const selectedLanguages = Array.isArray(safeState.selectedLanguages)
    ? safeState.selectedLanguages
    : ["Japanese"];
  const activeLanguage = safeState.activeLanguage || selectedLanguages[0] || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);

  const [name, setName] = useState(profile.name || "");
  const [username, setUsername] = useState(profile.username || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [dailyGoal, setDailyGoal] = useState(profile.dailyGoal || 15);
  const [nativeLanguage, setNativeLanguage] = useState(profile.nativeLanguage || "English");
  const [jlptTarget, setJlptTarget] = useState(profile.jlptTarget || langMeta.certLevels[0]);
  const [levels, setLevels] = useState(profile.levels || { Japanese: "beginner" });
  const [saved, setSaved] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => {
    setLevels(profile.levels || { Japanese: "beginner" });
    if (dirtyRef.current) return;
    setName(profile.name || "");
    setUsername(profile.username || "");
    setBio(profile.bio || "");
    setDailyGoal(profile.dailyGoal || 15);
    setNativeLanguage(profile.nativeLanguage || "English");
    setJlptTarget(profile.jlptTarget || langMeta.certLevels[0]);
  }, [
    profile.name,
    profile.username,
    profile.bio,
    profile.dailyGoal,
    profile.nativeLanguage,
    profile.jlptTarget,
    profile.levels,
    langMeta.certLevels,
  ]);

  const { level } = computeLevel(safeState.xp || 0);
  const { completedLessons, masteredVocab } = computeLanguageStats(safeState, activeLanguage);
  const achievements = computeAchievements(safeState);
  const unlockedBadges = achievements.filter((a) => a.unlocked);
  const activeLevelId = levels[activeLanguage] || "beginner";
  const initial = (name?.trim()?.charAt(0) || "N").toUpperCase();

  function saveProfile() {
    dirtyRef.current = false;
    updateProfile({
      name: name.trim(),
      username: username.trim(),
      bio: bio.trim(),
      dailyGoal,
      nativeLanguage,
      jlptTarget,
      levels,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleLanguageClick(languageName) {
    const selected = selectedLanguages.includes(languageName);
    if (!selected) {
      setLanguages([...selectedLanguages, languageName]);
    }
    setActiveLanguage(languageName);
  }

  function handleLevelPick(levelId) {
    const nextLevels = { ...levels, [activeLanguage]: levelId };
    setLevels(nextLevels);
    updateProfile({ levels: nextLevels });
  }

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <User size={13} />
            <span>LEARNER IDENTITY</span>
          </div>
          <h1 className="nv-page-title">Profile</h1>
          <p className="nv-page-subtitle">
            Manage your learning identity, active languages, proficiency levels, and goals.
          </p>
        </div>

        <LanguageBadge language={activeLanguage} showNative />
      </div>

      {/* IDENTITY OVERVIEW + STATS */}
      <div className="nv-grid-2">
        <GlassCard>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
            <div
              className="nv-avatar"
              style={{ width: 60, height: 60, flexBasis: 60, fontSize: 22 }}
            >
              {initial}
            </div>
            <div>
              <div className="nv-eyebrow">LEVEL {level} LEARNER</div>
              <h2 className="nv-panel-title" style={{ fontSize: 22 }}>
                {name || "Your Profile"}
              </h2>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {username ? `@${username.replace(/^@/, "")} · ` : ""}
                Learning {langMeta.name}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label htmlFor="nv-profile-name" className="nv-eyebrow" style={{ marginBottom: 6 }}>
                Display Name
              </label>
              <input
                id="nv-profile-name"
                className="nv-input"
                value={name}
                onChange={(e) => {
                  dirtyRef.current = true;
                  setName(e.target.value);
                }}
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label htmlFor="nv-profile-username" className="nv-eyebrow" style={{ marginBottom: 6 }}>
                Handle
              </label>
              <input
                id="nv-profile-username"
                className="nv-input"
                value={username}
                onChange={(e) => {
                  dirtyRef.current = true;
                  setUsername(e.target.value);
                }}
                placeholder="@username"
              />
            </div>

            <div>
              <label htmlFor="nv-profile-bio" className="nv-eyebrow" style={{ marginBottom: 6 }}>
                Learning Bio
              </label>
              <textarea
                id="nv-profile-bio"
                className="nv-textarea"
                rows={3}
                value={bio}
                onChange={(e) => {
                  dirtyRef.current = true;
                  setBio(e.target.value);
                }}
                placeholder="What motivates your language journey?"
              />
            </div>
          </div>
        </GlassCard>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <GlassCard>
            <div className="nv-eyebrow">STATISTICS</div>
            <h2 className="nv-panel-title" style={{ marginBottom: 14 }}>
              Cumulative Progress
            </h2>
            <div className="nv-grid-2">
              <div className="nv-glass-subcard">
                <strong style={{ display: "block", fontSize: 22 }}>{safeState.xp || 0}</strong>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Total XP</span>
              </div>
              <div className="nv-glass-subcard">
                <strong style={{ display: "block", fontSize: 22 }}>{safeState.streak || 0}d</strong>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Current Streak</span>
              </div>
              <div className="nv-glass-subcard">
                <strong style={{ display: "block", fontSize: 22 }}>{completedLessons.length}</strong>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {langMeta.name} lessons
                </span>
              </div>
              <div className="nv-glass-subcard">
                <strong style={{ display: "block", fontSize: 22 }}>{masteredVocab.length}</strong>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Words mastered</span>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="nv-eyebrow">
              <Trophy size={12} />
              <span>UNLOCKED BADGES ({unlockedBadges.length})</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              {unlockedBadges.length === 0 ? (
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  Complete lessons or vocabulary drills to unlock badges.
                </span>
              ) : (
                unlockedBadges.map((b) => (
                  <span key={b.id} className="nv-tag nv-tag--accent">
                    <Sparkles size={12} />
                    <span>{b.title}</span>
                  </span>
                ))
              )}
            </div>
          </GlassCard>

          <GlassCard>
            <div className="nv-eyebrow">NATIVE LANGUAGE</div>
            <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                Interface & explanations
              </span>
              <GlassDropdown
                value={nativeLanguage}
                options={NATIVE_OPTIONS}
                onChange={setNativeLanguage}
                ariaLabel="Native language"
                align="right"
              />
            </div>
          </GlassCard>
        </div>
      </div>

      {/* LANGUAGE WORKSPACE SELECTOR */}
      <GlassCard>
        <div className="nv-eyebrow">TARGET LANGUAGES</div>
        <h2 className="nv-panel-title">Languages You Are Learning</h2>
        <p style={{ margin: "4px 0 16px", fontSize: 13, color: "var(--text-muted)" }}>
          Click any language to add and activate it. Progress is saved per language.
        </p>

        <div className="nv-vocab-grid">
          {LANGUAGES.map((lang) => {
            const selected = selectedLanguages.includes(lang.name);
            const isActive = activeLanguage === lang.name;
            return (
              <div
                key={lang.id}
                className="nv-glass-subcard"
                style={{
                  borderColor: isActive
                    ? "var(--accent-border)"
                    : selected
                    ? "var(--border-strong)"
                    : "var(--border-glass)",
                  background: isActive ? "var(--accent-soft)" : "var(--glass-input)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="nv-lang-code">{lang.code}</span>
                  <span className={`nv-tag ${isActive ? "nv-tag--accent" : selected ? "nv-tag--success" : ""}`}>
                    {isActive ? "Active" : selected ? "Selected" : "Available"}
                  </span>
                </div>

                <div>
                  <strong style={{ display: "block", fontSize: 15 }}>{lang.name}</strong>
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{lang.native}</span>
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                  <button
                    type="button"
                    className={`nv-btn nv-btn--xs ${isActive ? "nv-btn--primary" : "nv-btn--secondary"}`}
                    style={{ flex: 1 }}
                    onClick={() => handleLanguageClick(lang.name)}
                  >
                    {isActive ? (
                      <>
                        <Check size={12} />
                        <span>Active</span>
                      </>
                    ) : selected ? (
                      <span>Switch to</span>
                    ) : (
                      <>
                        <Plus size={12} />
                        <span>Add</span>
                      </>
                    )}
                  </button>

                  {selected && selectedLanguages.length > 1 && (
                    <button
                      type="button"
                      className="nv-btn nv-btn--ghost nv-btn--xs"
                      onClick={() => removeLanguage(lang.name)}
                      aria-label={`Remove ${lang.name}`}
                      title={`Remove ${lang.name}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* PROFICIENCY LEVEL & TARGETS */}
      <div className="nv-grid-2">
        <GlassCard>
          <div className="nv-eyebrow">{langMeta.name.toUpperCase()} LEVEL</div>
          <h2 className="nv-panel-title" style={{ marginBottom: 14 }}>
            Current Proficiency
          </h2>
          <div className="nv-grid-2">
            {LEVELS.map((lvl) => {
              const chosen = activeLevelId === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => handleLevelPick(lvl.id)}
                  className="nv-glass-subcard"
                  style={{
                    textAlign: "left",
                    borderColor: chosen ? "var(--accent-border)" : "var(--border-glass)",
                    background: chosen ? "var(--accent-soft)" : "var(--glass-input)",
                  }}
                >
                  <strong style={{ display: "block", fontSize: 14 }}>{lvl.title}</strong>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{lvl.description}</span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="nv-eyebrow">TARGETS & GOALS</div>
          <h2 className="nv-panel-title" style={{ marginBottom: 14 }}>
            {langMeta.certName} Target & Daily Pace
          </h2>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
            {langMeta.certLevels.map((cert) => (
              <button
                key={cert}
                type="button"
                className={`nv-btn nv-btn--sm ${
                  jlptTarget === cert ? "nv-btn--primary" : "nv-btn--secondary"
                }`}
                onClick={() => setJlptTarget(cert)}
              >
                {langMeta.certName} {cert}
              </button>
            ))}
          </div>

          <div className="nv-eyebrow" style={{ marginBottom: 8 }}>DAILY GOAL</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {DAILY_GOALS.map((goal) => (
              <button
                key={goal.value}
                type="button"
                className={`nv-btn nv-btn--sm ${
                  dailyGoal === goal.value ? "nv-btn--primary" : "nv-btn--secondary"
                }`}
                onClick={() => setDailyGoal(goal.value)}
              >
                {goal.label}
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button type="button" className="nv-btn nv-btn--primary" onClick={saveProfile}>
          {saved ? <Check size={15} /> : null}
          <span>{saved ? "Profile Saved" : "Save Profile"}</span>
        </button>
      </div>
    </section>
  );
}
