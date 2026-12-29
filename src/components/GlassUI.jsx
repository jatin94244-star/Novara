import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Check, Play, RotateCcw, Square, Volume2, X } from "lucide-react";
import { getLanguageMeta } from "../data/curriculum";
import { canSpeak, speakText } from "../utils/speech";

export function PageTransition({ pageKey, children }) {
  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="nv-page-wrap"
    >
      {children}
    </motion.div>
  );
}

export function GlassCard({ children, className = "", hover = false, ...props }) {
  return (
    <div
      className={`nv-glass-card ${hover ? "nv-glass-card--hover" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function LanguageBadge({ language, showNative = false, size = "md" }) {
  const meta = getLanguageMeta(language);
  return (
    <span className={`nv-lang-badge nv-lang-badge--${size}`}>
      <span className="nv-lang-code">{meta.code}</span>
      <span className="nv-lang-name">{meta.name}</span>
      {showNative && meta.native !== meta.name && (
        <span className="nv-lang-native">{meta.native}</span>
      )}
    </span>
  );
}

export function AnimatedProgressBar({ value = 0, label, tone = "accent" }) {
  const clamped = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      className="nv-progress-track"
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || "Progress"}
    >
      <motion.div
        className={`nv-progress-fill nv-progress-fill--${tone}`}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

export function SpeakButton({ text, language, rate = 0.9, label = "Listen", compact = false }) {
  if (!canSpeak() || !text) return null;
  return (
    <button
      type="button"
      className={`nv-btn nv-btn--ghost ${compact ? "nv-btn--xs" : "nv-btn--sm"}`}
      onClick={(e) => {
        e.stopPropagation();
        speakText(text, language, rate);
      }}
      aria-label={`${label}: ${text}`}
    >
      <Volume2 size={compact ? 13 : 15} />
      {!compact && <span>{label}</span>}
    </button>
  );
}

export function GlassDropdown({
  value,
  options,
  onChange,
  ariaLabel,
  renderValue,
  align = "left",
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const current = options.find((opt) => opt.value === value) || options[0];

  return (
    <div className="nv-dropdown" ref={ref}>
      <button
        type="button"
        className="nv-dropdown-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        <span className="nv-dropdown-label">
          {renderValue ? renderValue(current) : current?.label}
        </span>
        <ChevronDown
          size={15}
          className={`nv-dropdown-chevron ${open ? "is-open" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className={`nv-dropdown-menu nv-dropdown-menu--${align}`}
            role="listbox"
            aria-label={ariaLabel}
          >
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`nv-dropdown-item ${selected ? "is-selected" : ""}`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  <span className="nv-dropdown-item-copy">
                    {opt.badge && <span className="nv-lang-code">{opt.badge}</span>}
                    <span>{opt.label}</span>
                    {opt.meta && <small>{opt.meta}</small>}
                  </span>
                  {selected && <Check size={14} className="nv-dropdown-check" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function GlassModal({ open, onClose, title, eyebrow, children, maxWidth = 560 }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="nv-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className="nv-modal"
            style={{ width: `min(${maxWidth}px, 100%)` }}
            role="dialog"
            aria-modal="true"
            aria-label={title || "Dialog"}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="nv-modal-head">
              <div>
                {eyebrow && <div className="nv-eyebrow">{eyebrow}</div>}
                {title && <h2 className="nv-modal-title">{title}</h2>}
              </div>
              <button
                type="button"
                className="nv-icon-btn"
                onClick={onClose}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="nv-modal-body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <GlassCard>
      <div className="nv-skeleton nv-skeleton--eyebrow" />
      <div className="nv-skeleton nv-skeleton--title" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div key={idx} className="nv-skeleton nv-skeleton--line" />
      ))}
    </GlassCard>
  );
}

export function normalizeCompareText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[.,!?;:'"()\[\]{}、。！？「」『』・…]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function compareRecognizedText(expected, recognized) {
  const cleanExp = normalizeCompareText(expected);
  const cleanRec = normalizeCompareText(recognized);
  if (!cleanExp || !cleanRec) {
    return { matchRatio: 0, tokens: [] };
  }

  // Use character-level tokens for CJK scripts without spaces, word tokens otherwise
  const hasSpaces = cleanExp.includes(" ") || cleanRec.includes(" ");
  const expTokens = hasSpaces ? cleanExp.split(" ") : [...cleanExp.replace(/\s+/g, "")];
  const recTokens = hasSpaces ? cleanRec.split(" ") : [...cleanRec.replace(/\s+/g, "")];

  const recCounts = new Map();
  recTokens.forEach((t) => recCounts.set(t, (recCounts.get(t) || 0) + 1));

  let matched = 0;
  const tokens = expTokens.map((token) => {
    const count = recCounts.get(token) || 0;
    if (count > 0) {
      recCounts.set(token, count - 1);
      matched += 1;
      return { token, status: "match" };
    }
    return { token, status: "miss" };
  });

  const extra = [];
  for (const [token, count] of recCounts.entries()) {
    for (let i = 0; i < count; i += 1) {
      extra.push({ token, status: "extra" });
    }
  }

  const matchRatio = expTokens.length ? Math.round((matched / expTokens.length) * 100) : 0;
  return { matchRatio, tokens: [...tokens, ...extra] };
}

export function WordDiffViewer({ expected, recognized }) {
  const { matchRatio, tokens } = compareRecognizedText(expected, recognized);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="nv-eyebrow">TEXT COMPARISON</span>
        <span className={`nv-tag ${matchRatio >= 80 ? "nv-tag--success" : matchRatio >= 50 ? "nv-tag--warning" : "nv-tag--accent"}`}>
          {matchRatio}% word/character overlap
        </span>
      </div>
      <div className="nv-diff-row">
        {tokens.map((item, idx) => (
          <span key={idx} className={`nv-diff-token nv-diff-token--${item.status}`}>
            {item.token}
          </span>
        ))}
      </div>
      <div style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", gap: 12, flexWrap: "wrap" }}>
        <span>Green: matched</span>
        <span>Red: missed from reference</span>
        <span>Amber: extra recognized</span>
      </div>
    </div>
  );
}

export function AudioPlayerBar({ text, language, rate = 0.9, onRateChange }) {
  const [speaking, setSpeaking] = useState(false);
  const didSpeakRef = useRef(false);
  const supported = canSpeak();

  useEffect(() => {
    return () => {
      if (supported && didSpeakRef.current) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore cleanup failures when speech engine is inactive
        }
      }
    };
  }, [supported]);

  function handlePlay(customRate = rate) {
    if (!supported || !text) return;
    try {
      didSpeakRef.current = true;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getLanguageMeta(language).speechLang;
      utterance.rate = customRate;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeaking(false);
    }
  }

  function handleStop() {
    if (!supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore stop errors
    }
    setSpeaking(false);
  }

  return (
    <div className="nv-audio-bar">
      {!supported ? (
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          Browser Web Speech synthesis is unavailable on this device. Use the transcript below.
        </span>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              className="nv-btn nv-btn--primary nv-btn--sm"
              onClick={() => (speaking ? handleStop() : handlePlay(rate))}
            >
              {speaking ? <Square size={13} /> : <Play size={13} />}
              <span>{speaking ? "Stop Audio" : "Play Audio"}</span>
            </button>
            <button
              type="button"
              className="nv-btn nv-btn--secondary nv-btn--sm"
              onClick={() => handlePlay(0.72)}
            >
              <RotateCcw size={13} />
              <span>Slow (0.72x)</span>
            </button>
          </div>
          {typeof onRateChange === "function" && (
            <div style={{ display: "flex", gap: 4 }}>
              {[0.75, 0.9, 1.05].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`nv-btn nv-btn--xs ${rate === r ? "nv-btn--primary" : "nv-btn--ghost"}`}
                  onClick={() => onRateChange(r)}
                >
                  {r}x
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
