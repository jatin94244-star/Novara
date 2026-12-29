import React from "react";

export function BrandLogo({ collapsed = false }) {
  return (
    <div className="nv-brand">
      <div className="nv-brand-mark" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.5L14.4 9.6L21.5 12L14.4 14.4L12 21.5L9.6 14.4L2.5 12L9.6 9.6L12 2.5Z"
            fill="currentColor"
          />
          <circle cx="18.5" cy="5.5" r="1.5" fill="currentColor" opacity="0.65" />
        </svg>
      </div>
      {!collapsed && (
        <div className="nv-brand-text">
          <span className="nv-brand-name">NOVARA</span>
          <span className="nv-brand-tag">AI Language Studio</span>
        </div>
      )}
    </div>
  );
}
