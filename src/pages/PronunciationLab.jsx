import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, History, Info, Mic, MicOff, Sparkles } from "lucide-react";
import { getLanguageMeta } from "../data/curriculum";
import { PRONUNCIATION_DRILLS } from "../data/practiceData";
import { useNovaraStore } from "../store/useNovaraStore";
import {
  GlassCard,
  LanguageBadge,
  SpeakButton,
  WordDiffViewer,
  compareRecognizedText,
} from "../components/GlassUI";

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function PronunciationLab() {
  const { state, recordSpeakingAttempt } = useNovaraStore();
  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const speechRate = state?.settings?.speechRate ?? 0.9;

  const drills = PRONUNCIATION_DRILLS[activeLanguage] || PRONUNCIATION_DRILLS.Japanese;
  const [levelFilter, setLevelFilter] = useState("all");
  const filtered =
    levelFilter === "all" ? drills : drills.filter((d) => d.level === levelFilter);

  const [selectedId, setSelectedId] = useState(drills[0].id);
  const activeDrill = filtered.find((d) => d.id === selectedId) || filtered[0] || drills[0];

  const [customTarget, setCustomTarget] = useState("");
  const referenceText = customTarget.trim() || activeDrill.text;

  const [listening, setListening] = useState(false);
  const [recognized, setRecognized] = useState("");
  const [manualCheck, setManualCheck] = useState("");
  const [speechError, setSpeechError] = useState("");
  const recognitionRef = useRef(null);

  const recognitionSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    setRecognized("");
    setManualCheck("");
    setSpeechError("");
    setSelectedId((PRONUNCIATION_DRILLS[activeLanguage] || PRONUNCIATION_DRILLS.Japanese)[0].id);
  }, [activeLanguage]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore stop errors
      }
    };
  }, []);

  function startListening() {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setSpeechError("Web Speech Recognition is not supported in this browser.");
      return;
    }

    setSpeechError("");
    setRecognized("");

    try {
      const recognition = new Ctor();
      recognition.lang = langMeta.speechLang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.onerror = (event) => {
        setListening(false);
        const code = event?.error;
        if (code === "not-allowed" || code === "service-not-allowed") {
          setSpeechError("Microphone permission denied. Allow mic access in your browser settings.");
        } else if (code === "no-speech") {
          setSpeechError("No speech detected. Try speaking closer to the microphone.");
        } else {
          setSpeechError(`Speech recognition error (${code || "unknown"}).`);
        }
      };

      recognition.onresult = (event) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || "";
        setRecognized(transcript);
        if (transcript.trim()) {
          const { matchRatio } = compareRecognizedText(referenceText, transcript);
          recordSpeakingAttempt(referenceText, transcript, matchRatio, 10);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setSpeechError("Could not start microphone recognition.");
    }
  }

  function stopListening() {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setListening(false);
  }

  function submitManualComparison(e) {
    e.preventDefault();
    if (!manualCheck.trim()) return;
    setRecognized(manualCheck.trim());
    const { matchRatio } = compareRecognizedText(referenceText, manualCheck.trim());
    recordSpeakingAttempt(referenceText, manualCheck.trim(), matchRatio, 5);
  }

  const history = (state?.speakingHistory || []).filter((h) => h.language === activeLanguage);

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <Mic size={13} />
            <span>SPEAKING PRACTICE</span>
          </div>
          <h1 className="nv-page-title">{langMeta.name} Pronunciation Lab</h1>
          <p className="nv-page-subtitle">
            Listen to reference sentences, speak aloud using browser speech recognition, and compare
            recognized words against the target text.
          </p>
        </div>
        <LanguageBadge language={activeLanguage} showNative />
      </div>

      {/* HONEST ACCURACY & COMPATIBILITY BANNER */}
      <div className={`nv-alert ${recognitionSupported ? "" : "nv-alert--warning"}`}>
        <Info size={16} style={{ flexShrink: 0, marginTop: 2, color: "var(--accent-strong)" }} />
        <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
          {recognitionSupported ? (
            <>
              <strong>Browser Speech Recognition Active:</strong> Compares transcribed speech against
              the reference sentence. This measures word/character transcription match — not acoustic
              phoneme scoring.
            </>
          ) : (
            <>
              <strong>Browser Compatibility Notice:</strong> Your current browser does not expose the
              Web Speech <code>SpeechRecognition</code> API (supported in Chrome, Edge, and Safari).
              You can still play native TTS audio and practice with manual text comparison below.
            </>
          )}
        </div>
      </div>

      {/* DRILL PICKER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div className="nv-pill-tabs">
          {["all", "beginner", "intermediate", "advanced"].map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`nv-pill-tab ${levelFilter === lvl ? "is-active" : ""}`}
              onClick={() => setLevelFilter(lvl)}
              style={{ textTransform: "capitalize" }}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="nv-scenario-strip">
        {filtered.map((drill) => {
          const active = activeDrill.id === drill.id && !customTarget.trim();
          return (
            <button
              key={drill.id}
              type="button"
              className={`nv-scenario-pill ${active ? "is-active" : ""}`}
              onClick={() => {
                setSelectedId(drill.id);
                setCustomTarget("");
                setRecognized("");
                setSpeechError("");
              }}
            >
              <strong style={{ fontSize: 13 }}>{drill.text}</strong>
              <small style={{ textTransform: "capitalize" }}>
                {drill.level} · {drill.english}
              </small>
            </button>
          );
        })}
      </div>

      {/* ACTIVE PRACTICE STUDIO */}
      <div className="nv-grid-2">
        <GlassCard style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="nv-eyebrow">REFERENCE SENTENCE</span>
            <SpeakButton text={referenceText} language={activeLanguage} rate={speechRate} />
          </div>

          <div className="nv-glass-subcard" style={{ padding: "18px 16px" }}>
            <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.45 }}>{referenceText}</div>
            {!customTarget.trim() && (
              <>
                <div style={{ fontSize: 13, color: "var(--accent-strong)", marginTop: 6 }}>
                  {activeDrill.reading}
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>
                  {activeDrill.english}
                </div>
              </>
            )}
          </div>

          <div>
            <label className="nv-eyebrow" style={{ marginBottom: 6 }}>
              OR ENTER CUSTOM PRACTICE SENTENCE
            </label>
            <input
              className="nv-input"
              placeholder={`Type any ${langMeta.name} sentence to practice...`}
              value={customTarget}
              onChange={(e) => {
                setCustomTarget(e.target.value);
                setRecognized("");
              }}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={!recognitionSupported}
              className={`nv-btn nv-pulse-ring ${
                listening ? "nv-btn--danger is-recording" : "nv-btn--primary"
              }`}
              onClick={listening ? stopListening : startListening}
            >
              {listening ? <MicOff size={16} /> : <Mic size={16} />}
              <span>{listening ? "Stop Listening" : `Speak ${langMeta.name}`}</span>
            </button>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Target locale: <code>{langMeta.speechLang}</code>
            </span>
          </div>

          {speechError && (
            <div className="nv-alert nv-alert--danger">
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{speechError}</span>
            </div>
          )}

          {(!recognitionSupported || Boolean(speechError)) && (
            <form onSubmit={submitManualComparison} style={{ display: "flex", gap: 8 }}>
              <input
                className="nv-input"
                placeholder="Type what you spoke to test text diff..."
                value={manualCheck}
                onChange={(e) => setManualCheck(e.target.value)}
              />
              <button type="submit" className="nv-btn nv-btn--secondary" disabled={!manualCheck.trim()}>
                Compare
              </button>
            </form>
          )}
        </GlassCard>

        <GlassCard style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="nv-eyebrow">
            <Sparkles size={12} />
            <span>RECOGNITION & DIFF FEEDBACK</span>
          </div>

          {!recognized ? (
            <div className="nv-glass-subcard" style={{ padding: "32px 16px", textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)" }}>
                Press <strong>Speak {langMeta.name}</strong> and read the reference sentence clearly.
              </p>
              <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--text-muted)" }}>
                Matched and missing words will be highlighted side-by-side here.
              </p>
            </div>
          ) : (
            <>
              <div className="nv-glass-subcard">
                <span className="nv-eyebrow">RECOGNIZED TRANSCRIPT</span>
                <p style={{ margin: "6px 0 0", fontSize: 17, fontWeight: 600 }}>{recognized}</p>
              </div>
              <WordDiffViewer expected={referenceText} recognized={recognized} />
            </>
          )}
        </GlassCard>
      </div>

      {/* PRACTICE HISTORY */}
      <GlassCard>
        <div className="nv-eyebrow">
          <History size={12} />
          <span>PRACTICE HISTORY ({history.length})</span>
        </div>
        <h2 className="nv-panel-title" style={{ marginBottom: 14 }}>
          Recent {langMeta.name} Speaking Attempts
        </h2>

        {history.length === 0 ? (
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
            No speaking attempts recorded for {langMeta.name} yet.
          </p>
        ) : (
          <div className="nv-activity-list">
            {history.slice(0, 6).map((item) => (
              <div key={item.id} className="nv-activity-row">
                <div style={{ minWidth: 0 }}>
                  <strong>{item.expected}</strong>
                  <small>Recognized: "{item.recognized}"</small>
                </div>
                <span className="nv-xp-chip">{item.matchRatio}% match</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </section>
  );
}
