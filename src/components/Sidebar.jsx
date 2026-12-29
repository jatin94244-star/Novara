import React from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarClock,
  FileCheck2,
  Flame,
  Headphones,
  Home,
  Layers,
  MessagesSquare,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  User,
  X,
  Zap,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { computeLevel } from "../utils/achievements";

const LEARN_NAV = [
  { id: "home", label: "Home", icon: Home },
  { id: "tutor", label: "AI Tutor", icon: Sparkles },
  { id: "path", label: "Lessons", icon: BookOpen, aliases: ["lesson"] },
  { id: "conversation", label: "Roleplay", icon: MessagesSquare },
  { id: "grammar", label: "Grammar Studio", icon: FileCheck2 },
];

const LABS_NAV = [
  { id: "vocab", label: "Vocabulary & SRS", icon: Layers },
  { id: "pronunciation", label: "Pronunciation Lab", icon: Mic },
  { id: "listening", label: "Listening Lab", icon: Headphones },
  { id: "challenge", label: "Daily Challenge", icon: Zap },
  { id: "dictionary", label: "Dictionary", icon: BookMarked },
  { id: "planner", label: "Study Planner", icon: CalendarClock },
];

const WORKSPACE_NAV = [
  { id: "analytics", label: "Analytics", icon: BarChart3, aliases: ["achievements"] },
  { id: "profile", label: "Profile", icon: User },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({
  page,
  setPage,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  state,
}) {
  const { level } = computeLevel(state?.xp || 0);
  const displayName = state?.profile?.name?.trim() || "Novara Learner";
  const initial = displayName.charAt(0).toUpperCase();
  const activeLang = state?.activeLanguage || "Japanese";
  const streak = state?.streak ?? 0;

  const navigate = (id) => {
    setPage(id);
    setMobileOpen(false);
  };

  const renderGroup = (title, items) => (
    <div className="nv-nav-group">
      {!collapsed && <div className="nv-nav-label">{title}</div>}
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          page === item.id || (Array.isArray(item.aliases) && item.aliases.includes(page));

        return (
          <button
            key={item.id}
            type="button"
            className={`nv-nav-item ${active ? "is-active" : ""}`}
            style={collapsed ? undefined : { padding: "8px 11px" }}
            onClick={() => navigate(item.id)}
            aria-current={active ? "page" : undefined}
            title={collapsed ? item.label : undefined}
          >
            {active && (
              <motion.span
                layoutId="nv-active-nav"
                className="nv-nav-active-bg"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="nv-nav-item-inner">
              <Icon size={16} className="nv-nav-icon" />
              {!collapsed && <span>{item.label}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div
          className="nv-drawer-overlay"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`nv-sidebar ${collapsed ? "is-collapsed" : ""} ${
          mobileOpen ? "is-mobile-open" : ""
        }`}
        aria-label="Primary navigation"
      >
        <div className="nv-sidebar-head">
          <BrandLogo collapsed={collapsed} />
          <button
            type="button"
            className="nv-icon-btn nv-desktop-only"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
          <button
            type="button"
            className="nv-icon-btn nv-mobile-only"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="nv-nav-scroll">
          {renderGroup("Learn", LEARN_NAV)}
          {renderGroup("Labs & Tools", LABS_NAV)}
          {renderGroup("Insights", WORKSPACE_NAV)}
        </nav>

        <div className="nv-sidebar-footer">
          {!collapsed && (
            <div className="nv-glass-subcard" style={{ padding: "9px 11px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Flame size={15} style={{ color: "var(--warning)", flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <strong style={{ display: "block", fontSize: 12 }}>
                    {streak}-day streak
                  </strong>
                  <span style={{ display: "block", fontSize: 11, color: "var(--text-muted)" }}>
                    Active: {activeLang}
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            className="nv-profile-mini"
            onClick={() => navigate("profile")}
            title={collapsed ? `${displayName} (Level ${level})` : undefined}
          >
            <div className="nv-avatar">{initial}</div>
            {!collapsed && (
              <div className="nv-profile-mini-meta">
                <strong>{displayName}</strong>
                <span>
                  Level {level} · {activeLang}
                </span>
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
