import React, { useState } from "react";
import {
  Bell,
  Download,
  Info,
  Monitor,
  Moon,
  Settings as SettingsIcon,
  Shield,
  Sun,
  Trash2,
  Volume2,
} from "lucide-react";
import { LANGUAGES, getLanguageMeta } from "../data/curriculum";
import { useNovaraStore } from "../store/useNovaraStore";
import {
  GlassCard,
  GlassDropdown,
  GlassModal,
} from "../components/GlassUI";

const THEME_MODES = [
  { id: "dark", label: "Dark Glass", icon: Moon, desc: "Deep midnight VisionOS dark surfaces" },
  { id: "light", label: "Light Glass", icon: Sun, desc: "Bright frosted alabaster surfaces" },
  { id: "system", label: "System", icon: Monitor, desc: "Follow your OS appearance automatically" },
];

const SPEECH_RATES = [
  { value: 0.75, label: "Slow (0.75x)" },
  { value: 0.9, label: "Balanced (0.9x)" },
  { value: 1.05, label: "Natural (1.05x)" },
];

export default function Settings() {
  const {
    state,
    updateSettings,
    updateProfile,
    setActiveLanguage,
    clearAllTutorHistory,
    clearAnalyticsHistory,
    exportProgress,
    resetProgress,
  } = useNovaraStore();

  const settings = state?.settings || {};
  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const dailyGoal = state?.profile?.dailyGoal || 15;

  const [confirmReset, setConfirmReset] = useState(false);
  const [statusNotice, setStatusNotice] = useState("");

  const languageOptions = LANGUAGES.map((l) => ({
    value: l.name,
    label: l.name,
    badge: l.code,
    meta: l.native !== l.name ? l.native : undefined,
  }));

  function handleExport() {
    try {
      const json = exportProgress();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "novara-progress.json";
      a.click();
      URL.revokeObjectURL(url);
      setStatusNotice("Exported novara-progress.json.");
    } catch {
      setStatusNotice("Could not export progress in this browser.");
    }
  }

  function handleResetConfirm() {
    resetProgress();
    setConfirmReset(false);
    setStatusNotice("Local learning progress reset to defaults.");
  }

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <SettingsIcon size={13} />
            <span>PREFERENCES & PRIVACY</span>
          </div>
          <h1 className="nv-page-title">Settings</h1>
          <p className="nv-page-subtitle">
            Manage theme appearance, language workspace defaults, speech playback, privacy controls,
            and account backup.
          </p>
        </div>
      </div>

      {statusNotice && (
        <div className="nv-alert nv-alert--success" style={{ justifyContent: "space-between" }}>
          <span>{statusNotice}</span>
          <button
            type="button"
            className="nv-btn nv-btn--ghost nv-btn--xs"
            onClick={() => setStatusNotice("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* THEME SELECTION */}
      <GlassCard>
        <div className="nv-eyebrow">APPEARANCE</div>
        <h2 className="nv-panel-title" style={{ marginBottom: 14 }}>
          Glass Theme Mode
        </h2>
        <div className="nv-grid-3">
          {THEME_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = (settings.theme || "dark") === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                className="nv-glass-subcard"
                onClick={() => updateSettings({ theme: mode.id })}
                style={{
                  textAlign: "left",
                  borderColor: active ? "var(--accent-border)" : "var(--border-glass)",
                  background: active ? "var(--accent-soft)" : "var(--glass-input)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <Icon size={16} style={{ color: active ? "var(--accent-strong)" : "var(--text-muted)" }} />
                  <strong style={{ fontSize: 14 }}>{mode.label}</strong>
                </div>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{mode.desc}</span>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* LANGUAGE & AUDIO PREFERENCES */}
      <div className="nv-grid-2">
        <GlassCard>
          <div className="nv-eyebrow">LANGUAGE PREFERENCES</div>
          <h2 className="nv-panel-title" style={{ marginBottom: 8 }}>
            Active Study Workspace
          </h2>

          <div className="nv-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: 13 }}>Primary Learning Language</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Currently studying {langMeta.name}
              </span>
            </div>
            <GlassDropdown
              value={activeLanguage}
              options={languageOptions}
              onChange={setActiveLanguage}
              ariaLabel="Primary learning language"
              align="right"
            />
          </div>

          <div className="nv-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: 13 }}>Daily Goal Target</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                {dailyGoal} minutes per day
              </span>
            </div>
            <GlassDropdown
              value={dailyGoal}
              options={[
                { value: 5, label: "5 min / day" },
                { value: 15, label: "15 min / day" },
                { value: 30, label: "30 min / day" },
                { value: 60, label: "60 min / day" },
              ]}
              onChange={(val) => updateProfile({ dailyGoal: val })}
              ariaLabel="Daily goal"
              align="right"
            />
          </div>
        </GlassCard>

        <GlassCard>
          <div className="nv-eyebrow">
            <Volume2 size={12} />
            <span>SPEECH & AUDIO</span>
          </div>
          <h2 className="nv-panel-title" style={{ marginBottom: 8 }}>
            Pronunciation Playback
          </h2>

          <div className="nv-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: 13 }}>Auto-speak lesson cards</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Automatically read new vocabulary cards aloud
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(settings.autoSpeak)}
              className={`nv-switch ${settings.autoSpeak ? "is-on" : ""}`}
              onClick={() => updateSettings({ autoSpeak: !settings.autoSpeak })}
            >
              <span className="nv-switch-thumb" />
            </button>
          </div>

          <div className="nv-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: 13 }}>Speech Rate</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Controls browser Web Speech playback speed
              </span>
            </div>
            <GlassDropdown
              value={settings.speechRate ?? 0.9}
              options={SPEECH_RATES}
              onChange={(rate) => updateSettings({ speechRate: rate })}
              ariaLabel="Speech playback rate"
              align="right"
            />
          </div>
        </GlassCard>
      </div>

      {/* PRIVACY CONTROLS & NOTIFICATIONS */}
      <div className="nv-grid-2">
        <GlassCard>
          <div className="nv-eyebrow">
            <Shield size={12} />
            <span>PRIVACY CONTROLS</span>
          </div>
          <h2 className="nv-panel-title" style={{ marginBottom: 8 }}>
            History & Analytics Controls
          </h2>

          <div className="nv-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: 13 }}>Save AI Tutor transcripts locally</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Keep per-language AI chat history in browser storage
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.saveTutorHistory !== false}
              className={`nv-switch ${settings.saveTutorHistory !== false ? "is-on" : ""}`}
              onClick={() => updateSettings({ saveTutorHistory: settings.saveTutorHistory === false })}
            >
              <span className="nv-switch-thumb" />
            </button>
          </div>

          <div className="nv-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: 13 }}>Track active study time & analytics</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Measure session duration and accuracy locally
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.trackAnalytics !== false}
              className={`nv-switch ${settings.trackAnalytics !== false ? "is-on" : ""}`}
              onClick={() => updateSettings({ trackAnalytics: settings.trackAnalytics === false })}
            >
              <span className="nv-switch-thumb" />
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <button
              type="button"
              className="nv-btn nv-btn--ghost nv-btn--sm"
              onClick={() => {
                clearAllTutorHistory();
                setStatusNotice("Cleared saved AI Tutor transcripts.");
              }}
            >
              Clear AI Chat History
            </button>
            <button
              type="button"
              className="nv-btn nv-btn--ghost nv-btn--sm"
              onClick={() => {
                clearAnalyticsHistory();
                setStatusNotice("Cleared recorded analytics & study time logs.");
              }}
            >
              Clear Analytics Logs
            </button>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="nv-eyebrow">
            <Bell size={12} />
            <span>NOTIFICATIONS & ACCOUNT</span>
          </div>
          <h2 className="nv-panel-title" style={{ marginBottom: 8 }}>
            Reminders, Backup & Reset
          </h2>

          <div className="nv-switch-row">
            <div>
              <strong style={{ display: "block", fontSize: 13 }}>Daily reminder preference</strong>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                Stored locally in browser settings
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(settings.dailyReminder)}
              className={`nv-switch ${settings.dailyReminder ? "is-on" : ""}`}
              onClick={() => updateSettings({ dailyReminder: !settings.dailyReminder })}
            >
              <span className="nv-switch-thumb" />
            </button>
          </div>

          <div className="nv-alert" style={{ margin: "14px 0" }}>
            <Info size={16} style={{ flexShrink: 0, color: "var(--accent-strong)", marginTop: 2 }} />
            <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>
              <strong>Local Persistence Mode:</strong> Data lives in browser <code>localStorage</code>.
              Cloud accounts, cross-device sync, and server push reminders require Phase 9 backend
              authentication & database integration.
            </span>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="nv-btn nv-btn--secondary" onClick={handleExport}>
              <Download size={15} />
              <span>Export Progress JSON</span>
            </button>

            <button
              type="button"
              className="nv-btn nv-btn--danger"
              onClick={() => setConfirmReset(true)}
            >
              <Trash2 size={15} />
              <span>Reset Local Data</span>
            </button>
          </div>
        </GlassCard>
      </div>

      <GlassModal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        eyebrow="CONFIRM RESET"
        title="Reset all local learning data?"
        maxWidth={440}
      >
        <p style={{ margin: "0 0 20px", fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
          This clears your saved XP, completed lessons, SRS schedules, personal dictionary, grammar
          milestones, and AI Tutor chat history in this browser.
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            type="button"
            className="nv-btn nv-btn--secondary nv-btn--sm"
            onClick={() => setConfirmReset(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="nv-btn nv-btn--danger nv-btn--sm"
            onClick={handleResetConfirm}
          >
            Yes, Reset Everything
          </button>
        </div>
      </GlassModal>
    </section>
  );
}
