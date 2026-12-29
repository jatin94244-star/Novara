import React from "react";
import { Flame, Menu, Moon, Sparkles, Sun } from "lucide-react";
import { LANGUAGES, getLanguageMeta } from "../data/curriculum";
import { GlassDropdown } from "./GlassUI";

const PAGE_LABELS = {
  home: "Dashboard",
  tutor: "AI Tutor",
  path: "Lessons",
  lesson: "Active Lesson",
  conversation: "AI Real-Life Roleplay",
  grammar: "Grammar Studio",
  vocab: "Vocabulary & SRS",
  pronunciation: "Pronunciation Lab",
  listening: "Listening Lab",
  challenge: "AI Daily Challenge",
  dictionary: "Personal Dictionary",
  planner: "AI Study Planner",
  analytics: "Analytics & Achievements",
  achievements: "Analytics & Achievements",
  profile: "Profile",
  settings: "Settings",
};

export default function Topbar({
  page,
  setPage,
  setMobileOpen,
  state,
  setActiveLanguage,
  updateSettings,
}) {
  const xp = state?.xp ?? 0;
  const streak = state?.streak ?? 0;
  const activeLanguage = state?.activeLanguage || "Japanese";
  const activeMeta = getLanguageMeta(activeLanguage);
  const initial = (state?.profile?.name?.trim()?.charAt(0) || "N").toUpperCase();

  const themeSetting = state?.settings?.theme || "dark";
  const resolvedTheme =
    themeSetting === "system" && typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark"
      : themeSetting === "light"
      ? "light"
      : "dark";

  const languageOptions = LANGUAGES.map((lang) => ({
    value: lang.name,
    label: lang.name,
    badge: lang.code,
    meta: lang.native !== lang.name ? lang.native : undefined,
  }));

  function toggleTheme() {
    updateSettings?.({ theme: resolvedTheme === "dark" ? "light" : "dark" });
  }

  return (
    <header className="nv-topbar">
      <div className="nv-topbar-left">
        <button
          type="button"
          className="nv-icon-btn nv-mobile-only"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={17} />
        </button>

        <div className="nv-topbar-title-group">
          <span className="nv-topbar-page">{PAGE_LABELS[page] || "NOVARA"}</span>
        </div>
      </div>

      <div className="nv-topbar-right">
        <GlassDropdown
          value={activeLanguage}
          options={languageOptions}
          onChange={(lang) => setActiveLanguage?.(lang)}
          ariaLabel="Switch learning language"
          align="right"
          renderValue={() => (
            <>
              <span className="nv-lang-code">{activeMeta.code}</span>
              <span className="nv-desktop-only">{activeMeta.name}</span>
            </>
          )}
        />

        <button
          type="button"
          className="nv-icon-btn"
          onClick={toggleTheme}
          aria-label={resolvedTheme === "dark" ? "Switch to light glass theme" : "Switch to dark glass theme"}
          title={resolvedTheme === "dark" ? "Light theme" : "Dark theme"}
        >
          {resolvedTheme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <div className="nv-stat-pill nv-stat-pill--streak nv-stat-pill--hide-xs" title="Current streak">
          <Flame size={14} />
          <span>{streak}d</span>
        </div>

        <div className="nv-stat-pill nv-stat-pill--accent" title="Total XP">
          <Sparkles size={14} />
          <span>{xp} XP</span>
        </div>

        <button
          type="button"
          className="nv-avatar"
          onClick={() => setPage("profile")}
          aria-label="Open profile"
          style={{ border: 0 }}
        >
          {initial}
        </button>
      </div>
    </header>
  );
}
