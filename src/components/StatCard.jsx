import React from "react";
import { GlassCard } from "./GlassUI";

export default function StatCard({ label, value, meta, icon }) {
  return (
    <GlassCard hover className="nv-stat-card">
      <div className="nv-stat-icon">{icon}</div>
      <div className="nv-stat-body">
        <span className="nv-stat-label">{label}</span>
        <strong className="nv-stat-value">{value}</strong>
        {meta && <small className="nv-stat-meta">{meta}</small>}
      </div>
    </GlassCard>
  );
}
