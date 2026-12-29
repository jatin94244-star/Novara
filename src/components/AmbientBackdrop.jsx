import React from "react";

export function AmbientBackdrop() {
  return (
    <div className="nv-backdrop" aria-hidden="true">
      <div className="nv-backdrop-mesh" />
      <div className="nv-orb nv-orb-1" />
      <div className="nv-orb nv-orb-2" />
      <div className="nv-orb nv-orb-3" />
      <div className="nv-backdrop-grain" />
    </div>
  );
}
