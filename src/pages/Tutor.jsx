import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  BookMarked,
  FileText,
  GraduationCap,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  LANGUAGES,
  LEVELS,
  getLanguageMeta,
  getTutorQuickPrompts,
} from "../data/curriculum";
import { AIService } from "../services/AIService";
import { useNovaraStore } from "../store/useNovaraStore";
import {
  GlassCard,
  GlassDropdown,
  GlassModal,
  SpeakButton,
} from "../components/GlassUI";

function normalizeHistory(messages) {
  return messages
    .filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "ai") &&
        typeof message.text === "string" &&
        message.text.trim()
    )
    .slice(-12)
    .map((message) => ({
      role: message.role === "ai" ? "assistant" : "user",
      content: message.text.trim(),
    }));
}

function normalizeTutorResult(result) {
  const data = result?.data || result || {};
  const followUp =
    typeof data.practiceQuestion === "string" && data.practiceQuestion.trim()
      ? data.practiceQuestion.trim()
      : typeof data.followUp === "string" && data.followUp.trim()
      ? data.followUp.trim()
      : null;

  return {
    reply: typeof data.reply === "string" ? data.reply.trim() : "",
    explanation: typeof data.explanation === "string" ? data.explanation.trim() : "",
    correction:
      typeof data.correction === "string" && data.correction.trim()
        ? data.correction.trim()
        : null,
    commonMistake:
      typeof data.commonMistake === "string" && data.commonMistake.trim()
        ? data.commonMistake.trim()
        : null,
    tip: typeof data.tip === "string" && data.tip.trim() ? data.tip.trim() : null,
    followUp,
    examples: Array.isArray(data.examples) ? data.examples : [],
    vocabularyNote: data.vocabularyNote || null,
  };
}

export default function Tutor() {
  const {
    state,
    setActiveLanguage,
    updateProfile,
    setTutorHistory,
    clearTutorHistory,
    addDictionaryWord,
    recordActivity,
  } = useNovaraStore();

  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const currentLevel = state?.profile?.levels?.[activeLanguage] || "beginner";
  const speechRate = state?.settings?.speechRate ?? 0.9;

  const savedMessages = Array.isArray(state?.tutorHistoryByLang?.[activeLanguage])
    ? state.tutorHistoryByLang[activeLanguage]
    : [];

  const [messages, setMessages] = useState(savedMessages);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryData, setSummaryData] = useState(null);
  const [summaryError, setSummaryError] = useState("");

  const [dictModal, setDictModal] = useState(null);
  const [savedToast, setSavedToast] = useState("");

  const inputRef = useRef(null);
  const chatRef = useRef(null);

  useEffect(() => {
    setMessages(
      Array.isArray(state?.tutorHistoryByLang?.[activeLanguage])
        ? state.tutorHistoryByLang[activeLanguage]
        : []
    );
  }, [activeLanguage, state?.tutorHistoryByLang]);

  useEffect(() => {
    if (!chatRef.current) return;
    chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, isThinking]);

  const languageOptions = LANGUAGES.map((lang) => ({
    value: lang.name,
    label: lang.name,
    badge: lang.code,
    meta: lang.native !== lang.name ? lang.native : undefined,
  }));

  const levelOptions = LEVELS.map((lvl) => ({
    value: lvl.id,
    label: lvl.title,
    meta: lvl.description,
  }));

  const quickPrompts = getTutorQuickPrompts(langMeta.name);

  function handleLevelChange(nextLevel) {
    updateProfile({
      levels: {
        ...(state?.profile?.levels || {}),
        [activeLanguage]: nextLevel,
      },
    });
  }

  async function askTutor(customPrompt) {
    const text = typeof customPrompt === "string" ? customPrompt : input;
    const cleanText = text.trim();

    if (!cleanText || isThinking) return;

    const previousMessages = messages;
    const userMessage = {
      id: Date.now(),
      role: "user",
      text: cleanText,
    };

    const withUser = [...previousMessages, userMessage];
    setMessages(withUser);
    setTutorHistory(activeLanguage, withUser);
    setInput("");
    setIsThinking(true);

    try {
      const result = await AIService.tutor(cleanText, {
        language: langMeta.iso,
        scenario: "free_tutor",
        history: normalizeHistory(previousMessages),
        level: currentLevel,
      });

      const ai = normalizeTutorResult(result);

      if (!ai.reply) {
        throw new Error("NOVARA AI returned an empty response.");
      }

      const aiMessage = {
        id: Date.now() + 1,
        role: "ai",
        text: ai.reply,
        english: ai.explanation,
        correction: ai.correction,
        commonMistake: ai.commonMistake,
        tip: ai.tip,
        followUp: ai.followUp,
        examples: ai.examples,
        vocabularyNote: ai.vocabularyNote,
      };

      const nextThread = [...withUser, aiMessage];
      setMessages(nextThread);
      setTutorHistory(activeLanguage, nextThread);
      recordActivity("tutor", `AI Tutor session in ${langMeta.name}`, 5, activeLanguage);
    } catch (error) {
      const errMessage = {
        id: Date.now() + 1,
        role: "ai",
        isError: true,
        text: error?.message || "Sorry, I couldn't connect to NOVARA AI.",
        english: "",
        correction: null,
        commonMistake: null,
        tip: null,
        followUp: null,
        examples: [],
      };
      setMessages([...withUser, errMessage]);
    } finally {
      setIsThinking(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  }

  async function handleSummarize() {
    if (messages.length < 2 || summaryLoading) return;
    setSummaryOpen(true);
    setSummaryLoading(true);
    setSummaryError("");
    setSummaryData(null);
    try {
      const data = await AIService.summarizeConversation({
        language: langMeta.iso,
        history: normalizeHistory(messages),
        level: currentLevel,
        mode: "tutor",
      });
      setSummaryData(data);
    } catch (err) {
      setSummaryError(err?.message || "Could not generate AI summary right now.");
    } finally {
      setSummaryLoading(false);
    }
  }

  function openSaveDictionary(message) {
    setDictModal({
      term: message.vocabularyNote?.term || message.text.slice(0, 80),
      reading: message.vocabularyNote?.reading || "",
      meaning: message.vocabularyNote?.meaning || message.english?.slice(0, 120) || "",
      example: message.examples?.[0] || message.text.slice(0, 160),
      notes: message.commonMistake || message.tip || "",
    });
  }

  function handleSaveDictSubmit(e) {
    e.preventDefault();
    if (!dictModal?.term?.trim()) return;
    addDictionaryWord({
      language: activeLanguage,
      term: dictModal.term,
      reading: dictModal.reading,
      meaning: dictModal.meaning,
      example: dictModal.example,
      notes: dictModal.notes,
      source: "tutor",
    });
    setDictModal(null);
    setSavedToast(`Saved "${dictModal.term}" to Personal Dictionary.`);
    setTimeout(() => setSavedToast(""), 2500);
  }

  function handleClear() {
    if (isThinking) return;
    setMessages([]);
    clearTutorHistory(activeLanguage);
    setInput("");
    setTimeout(() => inputRef.current?.focus(), 40);
  }

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <Sparkles size={13} />
            <span>AI LANGUAGE TEACHER</span>
          </div>
          <h1 className="nv-page-title">AI Tutor</h1>
          <p className="nv-page-subtitle">
            Structured {langMeta.name} coaching: explanations, corrections, examples, common
            mistakes, and interactive practice questions.
          </p>
        </div>
      </div>

      {savedToast && (
        <div className="nv-alert nv-alert--success">
          <span>{savedToast}</span>
        </div>
      )}

      <div className="nv-chat-shell">
        <GlassCard className="nv-chat-panel">
          <div className="nv-chat-header">
            <div className="nv-ai-identity">
              <div className="nv-ai-avatar">
                <Sparkles size={18} />
              </div>
              <div>
                <strong style={{ display: "block", fontSize: 14 }}>NOVARA Tutor</strong>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                  {langMeta.name} · {currentLevel}
                </span>
              </div>
            </div>

            <div className="nv-chat-controls">
              <GlassDropdown
                value={activeLanguage}
                options={languageOptions}
                onChange={setActiveLanguage}
                ariaLabel="Tutor language"
                align="right"
                renderValue={() => (
                  <>
                    <span className="nv-lang-code">{langMeta.code}</span>
                    <span>{langMeta.name}</span>
                  </>
                )}
              />

              <GlassDropdown
                value={currentLevel}
                options={levelOptions}
                onChange={handleLevelChange}
                ariaLabel="Learning level"
                align="right"
                renderValue={(opt) => (
                  <>
                    <GraduationCap size={14} style={{ color: "var(--accent-strong)" }} />
                    <span>{opt?.label}</span>
                  </>
                )}
              />

              <button
                type="button"
                className="nv-btn nv-btn--secondary nv-btn--sm"
                onClick={handleSummarize}
                disabled={isThinking || messages.length < 2}
                aria-label="Summarize conversation"
              >
                <FileText size={14} />
                <span>Summary</span>
              </button>

              <button
                type="button"
                className="nv-btn nv-btn--ghost nv-btn--sm"
                onClick={handleClear}
                disabled={isThinking || messages.length === 0}
                aria-label="Clear conversation"
              >
                <Trash2 size={14} />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div ref={chatRef} className="nv-chat-messages" aria-live="polite">
            {messages.length === 0 && (
              <div style={{ margin: "auto", textAlign: "center", maxWidth: 440, padding: "24px 12px" }}>
                <div
                  className="nv-ai-avatar"
                  style={{ width: 52, height: 52, margin: "0 auto 14px", borderRadius: 16 }}
                >
                  <Sparkles size={22} />
                </div>
                <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>
                  Start practicing {langMeta.name}
                </h2>
                <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)", lineHeight: 1.55 }}>
                  Ask for grammar explanations, translations, sentence checks, or natural examples
                  calibrated to your {currentLevel} level.
                </p>
              </div>
            )}

            {messages.map((message) => {
              const isUser = message.role === "user";
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`nv-msg-row ${isUser ? "nv-msg-row--user" : "nv-msg-row--ai"}`}
                >
                  <div
                    className={`nv-msg-bubble ${
                      isUser ? "nv-msg-bubble--user" : "nv-msg-bubble--ai"
                    }`}
                  >
                    {message.isError ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--danger)" }}>
                        <AlertCircle size={16} />
                        <span className="nv-msg-text">{message.text}</span>
                      </div>
                    ) : (
                      <>
                        <div className={`nv-msg-text ${!isUser ? "nv-msg-text--target" : ""}`}>
                          {message.text}
                        </div>

                        {!isUser && message.english && (
                          <div className="nv-msg-meta-box">
                            <span className="nv-msg-meta-label">1. Explanation</span>
                            {message.english}
                          </div>
                        )}

                        {!isUser && message.correction && (
                          <div className="nv-msg-meta-box nv-msg-meta-box--tip">
                            <span className="nv-msg-meta-label">2. Correct Sentence</span>
                            {message.correction}
                          </div>
                        )}

                        {!isUser && message.examples?.length > 0 && (
                          <div style={{ marginTop: 10 }}>
                            <span className="nv-msg-meta-label">3. Examples</span>
                            {message.examples.map((example, idx) => (
                              <div key={idx} className="nv-example-chip">
                                {example}
                              </div>
                            ))}
                          </div>
                        )}

                        {!isUser && message.commonMistake && (
                          <div className="nv-msg-meta-box nv-msg-meta-box--correction">
                            <span className="nv-msg-meta-label">4. Common Mistake</span>
                            {message.commonMistake}
                          </div>
                        )}

                        {!isUser && message.tip && (
                          <div className="nv-msg-meta-box">
                            <span className="nv-msg-meta-label">Tutor Tip</span>
                            {message.tip}
                          </div>
                        )}

                        {!isUser && (
                          <div className="nv-msg-actions">
                            <SpeakButton
                              text={message.text}
                              language={activeLanguage}
                              rate={speechRate}
                              compact
                            />
                            <button
                              type="button"
                              className="nv-btn nv-btn--ghost nv-btn--xs"
                              onClick={() => openSaveDictionary(message)}
                            >
                              <BookMarked size={12} />
                              <span>Save Word</span>
                            </button>
                            {message.followUp && (
                              <button
                                type="button"
                                className="nv-btn nv-btn--secondary nv-btn--xs"
                                onClick={() => askTutor(message.followUp)}
                                disabled={isThinking}
                              >
                                <span>5. Practice: {message.followUp}</span>
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {isThinking && (
              <div className="nv-msg-row nv-msg-row--ai">
                <div className="nv-msg-bubble nv-msg-bubble--ai">
                  <div className="nv-typing-dots" aria-label="NOVARA is thinking">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}
          </div>

          <form
            className="nv-chat-composer"
            onSubmit={(e) => {
              e.preventDefault();
              askTutor();
            }}
          >
            <textarea
              ref={inputRef}
              className="nv-chat-composer-input"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  askTutor();
                }
              }}
              placeholder={`Ask your ${langMeta.name} tutor anything...`}
              disabled={isThinking}
              aria-label={`Message to ${langMeta.name} AI Tutor`}
            />
            <button
              type="submit"
              className="nv-btn nv-btn--primary"
              style={{ height: 44 }}
              disabled={isThinking || !input.trim()}
            >
              <Send size={15} />
              <span>Send</span>
            </button>
          </form>
        </GlassCard>

        <div className="nv-chat-side">
          <GlassCard>
            <div className="nv-eyebrow">QUICK PROMPTS</div>
            <h2 className="nv-panel-title" style={{ marginBottom: 12 }}>
              Guided Starters
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {quickPrompts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="nv-quick-prompt-btn"
                  disabled={isThinking}
                  onClick={() => askTutor(item.prompt)}
                >
                  <strong>{item.title}</strong>
                  <small>{item.prompt}</small>
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <div className="nv-eyebrow">SESSION CONTEXT</div>
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Language</span>
                <strong>{langMeta.name}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Level</span>
                <strong style={{ textTransform: "capitalize" }}>{currentLevel}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Turns saved</span>
                <strong>{messages.length}</strong>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* CONVERSATION SUMMARY MODAL */}
      <GlassModal
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        eyebrow="AI SESSION REVIEW"
        title={`${langMeta.name} Tutor Summary`}
      >
        {summaryLoading ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 0" }}>
            <div className="nv-typing-dots">
              <span />
              <span />
              <span />
            </div>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
              Summarizing conversation takeaways...
            </span>
          </div>
        ) : summaryError ? (
          <div className="nv-alert nv-alert--danger">
            <AlertCircle size={16} />
            <span>{summaryError}</span>
          </div>
        ) : summaryData ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <strong style={{ fontSize: 16 }}>{summaryData.reply}</strong>
            {summaryData.explanation && (
              <div className="nv-glass-subcard">
                <span className="nv-eyebrow">STRENGTHS & COVERAGE</span>
                <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
                  {summaryData.explanation}
                </p>
              </div>
            )}
            {summaryData.correction && (
              <div className="nv-glass-subcard">
                <span className="nv-eyebrow">KEY PATTERN TO REVIEW</span>
                <p style={{ margin: "6px 0 0", fontSize: 13 }}>{summaryData.correction}</p>
              </div>
            )}
            {summaryData.examples?.length > 0 && (
              <div>
                <span className="nv-eyebrow">KEY EXPRESSIONS</span>
                {summaryData.examples.map((ex, i) => (
                  <div key={i} className="nv-example-chip">
                    {ex}
                  </div>
                ))}
              </div>
            )}
            {summaryData.tip && (
              <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
                Next tip: {summaryData.tip}
              </p>
            )}
          </div>
        ) : null}
      </GlassModal>

      {/* SAVE TO DICTIONARY MODAL */}
      <GlassModal
        open={Boolean(dictModal)}
        onClose={() => setDictModal(null)}
        eyebrow="PERSONAL DICTIONARY"
        title="Save expression to Dictionary"
      >
        {dictModal && (
          <form onSubmit={handleSaveDictSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label className="nv-eyebrow" style={{ marginBottom: 4 }}>Word / Phrase</label>
              <input
                className="nv-input"
                value={dictModal.term}
                onChange={(e) => setDictModal({ ...dictModal, term: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="nv-eyebrow" style={{ marginBottom: 4 }}>Reading / Pronunciation</label>
              <input
                className="nv-input"
                value={dictModal.reading}
                onChange={(e) => setDictModal({ ...dictModal, reading: e.target.value })}
              />
            </div>
            <div>
              <label className="nv-eyebrow" style={{ marginBottom: 4 }}>Meaning</label>
              <input
                className="nv-input"
                value={dictModal.meaning}
                onChange={(e) => setDictModal({ ...dictModal, meaning: e.target.value })}
              />
            </div>
            <div>
              <label className="nv-eyebrow" style={{ marginBottom: 4 }}>Personal Notes</label>
              <textarea
                className="nv-textarea"
                rows={2}
                value={dictModal.notes}
                onChange={(e) => setDictModal({ ...dictModal, notes: e.target.value })}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="nv-btn nv-btn--secondary nv-btn--sm" onClick={() => setDictModal(null)}>
                Cancel
              </button>
              <button type="submit" className="nv-btn nv-btn--primary nv-btn--sm">
                Save to Dictionary
              </button>
            </div>
          </form>
        )}
      </GlassModal>
    </section>
  );
}
