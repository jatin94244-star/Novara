import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  BookMarked,
  Check,
  CheckCircle2,
  Copy,
  Languages,
  MessagesSquare,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { getLanguageMeta, getScenariosForLanguage } from "../data/curriculum";
import { AIService } from "../services/AIService";
import { useNovaraStore } from "../store/useNovaraStore";
import {
  AnimatedProgressBar,
  GlassCard,
  GlassModal,
  LanguageBadge,
  SpeakButton,
} from "../components/GlassUI";

const ROLE_PERSONAS = {
  cafe: "Local Café Barista",
  restaurant: "Restaurant Server",
  meeting: "Friendly New Acquaintance",
  shopping: "Boutique Associate",
  travel: "Transit Station Guide",
  hotel: "Hotel Front Desk Agent",
  interview: "Hiring Manager",
  daily: "Everyday Conversation Partner",
};

function createStarter(scenario) {
  return {
    role: "assistant",
    content: scenario.starter || `Hello! Let's practice ${scenario.title}.`,
    english: scenario.english || "Roleplay opening.",
    correction: null,
    tip: null,
    score: null,
    followUp: null,
    vocabularySuggestions: [],
  };
}

function getInitialStats() {
  return {
    messages: 0,
    totalScore: 0,
    scoredMessages: 0,
    xp: 0,
  };
}

export default function Conversation({ state: propState, addXP }) {
  const { state: storeState, addCustomScenario, addDictionaryWord } = useNovaraStore();
  const state = propState || storeState;

  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const activeLevel = state?.profile?.levels?.[activeLanguage] || "beginner";
  const speechRate = state?.settings?.speechRate ?? 0.9;

  const builtInScenarios = useMemo(
    () =>
      getScenariosForLanguage(activeLanguage).map((s) => ({
        ...s,
        characterRole: ROLE_PERSONAS[s.id] || "Conversation Partner",
      })),
    [activeLanguage]
  );

  const customScenarios = Array.isArray(state?.roleplayCustomScenarios)
    ? state.roleplayCustomScenarios
    : [];
  const scenarios = useMemo(
    () => [...customScenarios, ...builtInScenarios],
    [customScenarios, builtInScenarios]
  );

  const [selectedId, setSelectedId] = useState(scenarios[0].id);
  const selectedScenario =
    scenarios.find((s) => s.id === selectedId) || scenarios[0];

  const [messages, setMessages] = useState([createStarter(selectedScenario)]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showEnglish, setShowEnglish] = useState({});
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [stats, setStats] = useState(getInitialStats);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [aiSummary, setAiSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customForm, setCustomForm] = useState({
    title: "",
    characterRole: "",
    description: "",
    starter: "",
  });
  const [savedWordNotice, setSavedWordNotice] = useState("");

  const chatRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    const nextScenario = scenarios.find((s) => s.id === selectedId) || scenarios[0];
    setMessages([createStarter(nextScenario)]);
    setInput("");
    setError("");
    setShowEnglish({});
    setCopiedIndex(null);
    setStats(getInitialStats());
    setSessionFinished(false);
    setAiSummary(null);
  }, [activeLanguage]);

  useEffect(() => {
    if (!chatRef.current) return;
    chatRef.current.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  function changeScenario(scenario) {
    if (loading) return;
    setSelectedId(scenario.id);
    setMessages([createStarter(scenario)]);
    setInput("");
    setError("");
    setShowEnglish({});
    setCopiedIndex(null);
    setStats(getInitialStats());
    setSessionFinished(false);
    setAiSummary(null);
    setTimeout(() => textareaRef.current?.focus(), 80);
  }

  function clearConversation() {
    if (loading) return;
    setMessages([createStarter(selectedScenario)]);
    setInput("");
    setError("");
    setShowEnglish({});
    setCopiedIndex(null);
    setStats(getInitialStats());
    setSessionFinished(false);
    setAiSummary(null);
    setTimeout(() => textareaRef.current?.focus(), 80);
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading || sessionFinished) return;

    setError("");
    const userMessage = { role: "user", content: text };
    const historyForApi = messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const data = await AIService.evaluateConversation(text, {
        language: langMeta.iso,
        scenario: selectedScenario.title,
        character: selectedScenario.characterRole,
        history: historyForApi,
        level: activeLevel,
      });

      const reply = data?.utterance || data?.reply || data?.japanese || "";
      if (!reply.trim()) {
        throw new Error("NOVARA AI returned an empty response.");
      }

      const score = typeof data.score === "number" ? data.score : null;
      const assistantMessage = {
        role: "assistant",
        content: reply,
        english: data.translation || data.english || "",
        correction: data.correction || null,
        tip: data.tip || null,
        score,
        followUp: data.followUp || null,
        vocabularySuggestions: Array.isArray(data.vocabularySuggestions)
          ? data.vocabularySuggestions
          : [],
      };

      setMessages((prev) => [...prev, assistantMessage]);

      const scored = typeof score === "number";
      const earnedXP = scored ? Math.max(5, Math.round(score / 5)) : 5;

      setStats((prev) => ({
        messages: prev.messages + 1,
        totalScore: prev.totalScore + (scored ? score : 0),
        scoredMessages: prev.scoredMessages + (scored ? 1 : 0),
        xp: prev.xp + earnedXP,
      }));

      if (typeof addXP === "function") {
        addXP(earnedXP, {
          kind: "conversation",
          title: `${selectedScenario.title} roleplay in ${langMeta.name}`,
          language: activeLanguage,
        });
      }
    } catch (err) {
      setMessages((prev) => prev.slice(0, -1));
      setInput((prev) => (prev.trim() ? prev : text));
      setError(err?.message || "Sorry, couldn't connect to NOVARA AI.");
    } finally {
      setLoading(false);
      setTimeout(() => textareaRef.current?.focus(), 80);
    }
  }

  async function finishRoleplay() {
    if (loading || stats.messages === 0) return;
    setSessionFinished(true);
    setSummaryLoading(true);
    try {
      const historyForApi = messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const data = await AIService.summarizeConversation({
        language: langMeta.iso,
        history: historyForApi,
        level: activeLevel,
        mode: "conversation",
        scenario: selectedScenario.title,
      });
      setAiSummary(data);
    } catch {
      setAiSummary(null);
    } finally {
      setSummaryLoading(false);
    }
  }

  function handleSaveSuggestion(phrase) {
    addDictionaryWord({
      language: activeLanguage,
      term: phrase,
      meaning: `Suggested in ${selectedScenario.title}`,
      source: "roleplay",
    });
    setSavedWordNotice(`Saved "${phrase}" to Personal Dictionary.`);
    setTimeout(() => setSavedWordNotice(""), 2400);
  }

  function handleCreateScenario(e) {
    e.preventDefault();
    if (!customForm.title.trim()) return;
    addCustomScenario({
      title: customForm.title,
      characterRole: customForm.characterRole || "Local Partner",
      description: customForm.description || "Custom AI dialogue practice",
      starter: customForm.starter || `Hello! Welcome to ${customForm.title}.`,
    });
    setCustomForm({ title: "", characterRole: "", description: "", starter: "" });
    setCustomOpen(false);
  }

  async function copyText(text, index) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1200);
    } catch {
      // ignore clipboard error
    }
  }

  const averageScore =
    stats.scoredMessages > 0
      ? Math.round(stats.totalScore / stats.scoredMessages)
      : 0;
  const progress = Math.min(100, Math.round((stats.messages / 10) * 100));

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <MessagesSquare size={13} />
            <span>REAL-LIFE ROLEPLAY</span>
          </div>
          <h1 className="nv-page-title">AI Roleplay Studio</h1>
          <p className="nv-page-subtitle">
            Practice realistic {langMeta.name} scenarios with an AI character adapted to your{" "}
            {activeLevel} level.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <LanguageBadge language={activeLanguage} showNative />
          <button
            type="button"
            className="nv-btn nv-btn--secondary nv-btn--sm"
            onClick={() => setCustomOpen(true)}
          >
            <Plus size={14} />
            <span>Custom Scenario</span>
          </button>
        </div>
      </div>

      {savedWordNotice && (
        <div className="nv-alert nv-alert--success">
          <span>{savedWordNotice}</span>
        </div>
      )}

      {/* SCENARIO STRIP */}
      <div className="nv-scenario-strip" role="listbox" aria-label="Roleplay scenarios">
        {scenarios.map((scenario) => {
          const active = selectedScenario.id === scenario.id;
          return (
            <button
              key={scenario.id}
              type="button"
              role="option"
              aria-selected={active}
              disabled={loading}
              className={`nv-scenario-pill ${active ? "is-active" : ""}`}
              onClick={() => changeScenario(scenario)}
            >
              <strong>{scenario.title}</strong>
              <small>{scenario.characterRole}</small>
            </button>
          );
        })}
      </div>

      {/* ACTIVE CHARACTER & METRICS */}
      <GlassCard>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 14,
            flexWrap: "wrap",
            marginBottom: 14,
          }}
        >
          <div>
            <div className="nv-eyebrow">
              <UserCheck size={12} />
              <span>AI CHARACTER: {selectedScenario.characterRole?.toUpperCase()}</span>
            </div>
            <h2 className="nv-panel-title">{selectedScenario.title}</h2>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              {selectedScenario.description}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="nv-tag">{stats.messages} turns</span>
            <span className="nv-tag">Avg: {averageScore || "—"}</span>
            <span className="nv-xp-chip">+{stats.xp} XP</span>

            <button
              type="button"
              className="nv-btn nv-btn--ghost nv-btn--sm"
              onClick={clearConversation}
              disabled={loading}
            >
              <RotateCcw size={13} />
              <span>Restart</span>
            </button>

            <button
              type="button"
              className="nv-btn nv-btn--secondary nv-btn--sm"
              onClick={finishRoleplay}
              disabled={loading || stats.messages === 0 || sessionFinished}
            >
              <CheckCircle2 size={13} />
              <span>Finish & Review</span>
            </button>
          </div>
        </div>

        <AnimatedProgressBar value={progress} label="Roleplay session progress" />
      </GlassCard>

      {/* DIALOGUE WINDOW */}
      <GlassCard className="nv-chat-panel">
        <div ref={chatRef} className="nv-chat-messages" aria-live="polite">
          {messages.map((message, index) => {
            const isUser = message.role === "user";
            return (
              <motion.div
                key={`${index}-${message.content.slice(0, 16)}`}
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
                  <div className="nv-msg-meta-label" style={{ marginBottom: 6 }}>
                    {isUser ? "You" : `${selectedScenario.characterRole} · ${selectedScenario.title}`}
                  </div>

                  <div className={`nv-msg-text ${!isUser ? "nv-msg-text--target" : ""}`}>
                    {message.content}
                  </div>

                  {!isUser && (
                    <div className="nv-msg-actions">
                      <SpeakButton
                        text={message.content}
                        language={activeLanguage}
                        rate={speechRate}
                        compact
                      />

                      <button
                        type="button"
                        className="nv-btn nv-btn--ghost nv-btn--xs"
                        onClick={() => copyText(message.content, index)}
                      >
                        {copiedIndex === index ? <Check size={12} /> : <Copy size={12} />}
                        <span>{copiedIndex === index ? "Copied" : "Copy"}</span>
                      </button>

                      {message.english && (
                        <button
                          type="button"
                          className="nv-btn nv-btn--ghost nv-btn--xs"
                          onClick={() =>
                            setShowEnglish((prev) => ({ ...prev, [index]: !prev[index] }))
                          }
                        >
                          <Languages size={12} />
                          <span>{showEnglish[index] ? "Hide English" : "Translate"}</span>
                        </button>
                      )}
                    </div>
                  )}

                  {!isUser && message.english && showEnglish[index] && (
                    <div className="nv-msg-meta-box">
                      <span className="nv-msg-meta-label">Translation</span>
                      {message.english}
                    </div>
                  )}

                  {!isUser && message.correction && (
                    <div className="nv-msg-meta-box nv-msg-meta-box--correction">
                      <span className="nv-msg-meta-label">Grammar Feedback</span>
                      {message.correction}
                    </div>
                  )}

                  {!isUser && message.tip && (
                    <div className="nv-msg-meta-box nv-msg-meta-box--tip">
                      <span className="nv-msg-meta-label">Coaching Tip</span>
                      {message.tip}
                    </div>
                  )}

                  {!isUser && message.vocabularySuggestions?.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <span className="nv-msg-meta-label">Suggested Vocabulary (click to save)</span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                        {message.vocabularySuggestions.map((phrase, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className="nv-btn nv-btn--ghost nv-btn--xs"
                            onClick={() => handleSaveSuggestion(phrase)}
                          >
                            <BookMarked size={11} />
                            <span>{phrase}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!isUser && typeof message.score === "number" && (
                    <div
                      style={{
                        marginTop: 10,
                        paddingTop: 8,
                        borderTop: "1px solid var(--border-glass)",
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 11,
                        color: "var(--text-muted)",
                      }}
                    >
                      <span>{langMeta.name} turn evaluation</span>
                      <strong style={{ color: "var(--text-primary)" }}>{message.score}/100</strong>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}

          {loading && (
            <div className="nv-msg-row nv-msg-row--ai">
              <div className="nv-msg-bubble nv-msg-bubble--ai">
                <div className="nv-typing-dots" aria-label="NOVARA is replying">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          )}
        </div>

        {sessionFinished && (
          <div style={{ padding: "0 18px 18px" }}>
            <div className="nv-alert nv-alert--success" style={{ flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", width: "100%", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <strong style={{ display: "block", fontSize: 15 }}>
                    Roleplay Complete — +{stats.xp} XP Earned
                  </strong>
                  <span>
                    {stats.messages} turns · Average turn score: {averageScore || "—"}
                  </span>
                </div>
                <button type="button" className="nv-btn nv-btn--primary nv-btn--sm" onClick={clearConversation}>
                  <Sparkles size={14} />
                  <span>Start New Roleplay</span>
                </button>
              </div>

              {summaryLoading ? (
                <span style={{ fontSize: 12 }}>Generating AI session summary...</span>
              ) : aiSummary ? (
                <div className="nv-glass-subcard" style={{ width: "100%" }}>
                  <strong style={{ display: "block", fontSize: 13 }}>{aiSummary.utterance}</strong>
                  {aiSummary.translation && (
                    <p style={{ margin: "4px 0 0", fontSize: 12 }}>{aiSummary.translation}</p>
                  )}
                  {aiSummary.tip && (
                    <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-muted)" }}>
                      Next focus: {aiSummary.tip}
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        )}

        {error && (
          <div style={{ padding: "0 18px 14px" }}>
            <div className="nv-alert nv-alert--danger" style={{ justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: 8 }}>
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
              <button type="button" className="nv-btn nv-btn--ghost nv-btn--xs" onClick={() => setError("")}>
                Dismiss
              </button>
            </div>
          </div>
        )}

        {!sessionFinished && (
          <div className="nv-chat-composer">
            <textarea
              ref={textareaRef}
              className="nv-chat-composer-input"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={`Reply to ${selectedScenario.characterRole} in ${langMeta.name}...`}
              disabled={loading}
              aria-label={`Reply in ${langMeta.name}`}
            />
            <button
              type="button"
              className="nv-btn nv-btn--primary"
              style={{ height: 44 }}
              disabled={!input.trim() || loading}
              onClick={sendMessage}
            >
              <Send size={15} />
              <span>Send</span>
            </button>
          </div>
        )}
      </GlassCard>

      {/* CUSTOM SCENARIO MODAL */}
      <GlassModal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        eyebrow="EXTENSIBLE SCENARIOS"
        title="Create Custom Roleplay"
      >
        <form onSubmit={handleCreateScenario} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label className="nv-eyebrow" style={{ marginBottom: 4 }}>Scenario Title</label>
            <input
              className="nv-input"
              placeholder="e.g., Pharmacy Visit"
              value={customForm.title}
              onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="nv-eyebrow" style={{ marginBottom: 4 }}>AI Character Persona</label>
            <input
              className="nv-input"
              placeholder="e.g., Helpful Pharmacist"
              value={customForm.characterRole}
              onChange={(e) => setCustomForm({ ...customForm, characterRole: e.target.value })}
            />
          </div>
          <div>
            <label className="nv-eyebrow" style={{ marginBottom: 4 }}>Description</label>
            <input
              className="nv-input"
              placeholder="Describe the goal of this roleplay"
              value={customForm.description}
              onChange={(e) => setCustomForm({ ...customForm, description: e.target.value })}
            />
          </div>
          <div>
            <label className="nv-eyebrow" style={{ marginBottom: 4 }}>Opening Line (Optional)</label>
            <input
              className="nv-input"
              placeholder={`Opening prompt in ${langMeta.name} or English`}
              value={customForm.starter}
              onChange={(e) => setCustomForm({ ...customForm, starter: e.target.value })}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="nv-btn nv-btn--secondary nv-btn--sm" onClick={() => setCustomOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="nv-btn nv-btn--primary nv-btn--sm">
              Create Scenario
            </button>
          </div>
        </form>
      </GlassModal>
    </section>
  );
}
