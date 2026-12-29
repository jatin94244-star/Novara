import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  Check,
  CheckCircle2,
  FileCheck2,
  HelpCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  GRAMMAR_TOPICS,
  getGrammarExamples,
  getLanguageMeta,
} from "../data/curriculum";
import { GRAMMAR_QUIZZES } from "../data/practiceData";
import { AIService } from "../services/AIService";
import { useNovaraStore } from "../store/useNovaraStore";
import {
  GlassCard,
  GlassModal,
  LanguageBadge,
  SpeakButton,
} from "../components/GlassUI";

export default function Grammar({ state: propState }) {
  const {
    state: storeState,
    toggleGrammarTopic,
    recordGrammarPractice,
    recordActivity,
  } = useNovaraStore();
  const state = propState || storeState;

  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const activeLevel = state?.profile?.levels?.[activeLanguage] || "beginner";
  const speechRate = state?.settings?.speechRate ?? 0.9;

  const topics = GRAMMAR_TOPICS[activeLanguage] || GRAMMAR_TOPICS.Japanese;
  const completedIds = Array.isArray(state?.completedGrammarByLang?.[activeLanguage])
    ? state.completedGrammarByLang[activeLanguage]
    : [];
  const weakMap = state?.weakGrammarByLang?.[activeLanguage] || {};
  const examples = getGrammarExamples(activeLanguage);

  const [tab, setTab] = useState("topics");
  const [difficulty, setDifficulty] = useState("all");
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  // Per-topic quiz modal & AI deep dive modal
  const [quizTopic, setQuizTopic] = useState(null);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);

  const [aiExplainModal, setAiExplainModal] = useState(null);
  const [aiExplainLoading, setAiExplainLoading] = useState(false);

  useEffect(() => {
    setResult(null);
    setError("");
    setInput("");
  }, [activeLanguage]);

  const filteredTopics = topics.filter((topic) => {
    if (difficulty === "weak") return (weakMap[topic.id]?.misses || 0) > 0;
    if (difficulty === "all") return true;
    return topic.level === difficulty;
  });

  async function checkGrammar() {
    const clean = input.trim();
    if (!clean || checking) return;

    setChecking(true);
    setResult(null);
    setError("");

    try {
      const data = await AIService.analyzeWriting(clean, {
        language: langMeta.iso,
        level: activeLevel,
      });

      const score = typeof data?.score === "number" ? data.score : 0;
      const correction = data?.corrected || data?.correction || clean;
      const meaning = data?.translation || data?.english || "No English translation provided.";
      const grammar = data?.explanation || "No detailed explanation provided.";
      const issues = Array.isArray(data?.issues) ? data.issues : [];

      let status = "Needs Practice";
      if (score >= 90) status = "Excellent";
      else if (score >= 75) status = "Good";
      else if (score >= 50) status = "Fair";

      setResult({
        score,
        status,
        correct: Boolean(data?.correct),
        correction,
        meaning,
        grammar,
        issues,
      });

      recordActivity("grammar", `AI Grammar check (${score}/100)`, 10, activeLanguage);
    } catch (err) {
      setError(err?.message || "Sorry, couldn't connect to the AI server.");
    } finally {
      setChecking(false);
    }
  }

  async function openAiExplain(topic) {
    setAiExplainModal({ title: topic.title, data: null, error: "" });
    setAiExplainLoading(true);
    try {
      const data = await AIService.explainGrammarTopic({
        language: langMeta.iso,
        topicTitle: topic.title,
        level: activeLevel,
      });
      setAiExplainModal({ title: topic.title, data, error: "" });
    } catch (err) {
      setAiExplainModal({
        title: topic.title,
        data: null,
        error: err?.message || "Could not load AI explanation.",
      });
    } finally {
      setAiExplainLoading(false);
    }
  }

  function openTopicQuiz(topic) {
    setQuizTopic(topic);
    setQuizIdx(0);
    setQuizAnswer(null);
  }

  const activeQuestions = quizTopic
    ? GRAMMAR_QUIZZES[quizTopic.id] || [
        {
          question: `Which sentence demonstrates "${quizTopic.title}"?`,
          options: [
            quizTopic.examples[0]?.target || "Example A",
            "Not applicable",
            "None of the above",
            "Skip",
          ],
          answer: quizTopic.examples[0]?.target || "Example A",
          explanation: quizTopic.explanation,
        },
      ]
    : [];

  const activeQuestion = activeQuestions[quizIdx];

  function answerQuiz(opt) {
    if (quizAnswer || !activeQuestion || !quizTopic) return;
    setQuizAnswer(opt);
    const isCorrect = opt === activeQuestion.answer;
    recordGrammarPractice(quizTopic.id, quizTopic.title, isCorrect, 10);
  }

  function tryInChecker(sentence) {
    setInput(sentence);
    setResult(null);
    setError("");
    setTab("checker");
  }

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <FileCheck2 size={13} />
            <span>GRAMMAR STUDIO</span>
          </div>
          <h1 className="nv-page-title">{langMeta.name} Grammar Studio</h1>
          <p className="nv-page-subtitle">
            Master grammar patterns, track weak topics with practice drills, request AI deep-dives,
            and check your own sentences.
          </p>
        </div>

        <LanguageBadge language={activeLanguage} showNative />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div className="nv-pill-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "topics"}
            className={`nv-pill-tab ${tab === "topics" ? "is-active" : ""}`}
            onClick={() => setTab("topics")}
          >
            <BookMarked size={14} />
            <span>Topics & Drills ({completedIds.length}/{topics.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === "checker"}
            className={`nv-pill-tab ${tab === "checker" ? "is-active" : ""}`}
            onClick={() => setTab("checker")}
          >
            <Sparkles size={14} />
            <span>AI Sentence Checker</span>
          </button>
        </div>

        {tab === "topics" && (
          <div className="nv-pill-tabs">
            {["all", "beginner", "intermediate", "advanced", "weak"].map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`nv-pill-tab ${difficulty === lvl ? "is-active" : ""}`}
                onClick={() => setDifficulty(lvl)}
                style={{ textTransform: "capitalize" }}
              >
                {lvl === "weak" ? "Needs Review" : lvl}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === "topics" && (
        <div className="nv-grid-2">
          {filteredTopics.length === 0 ? (
            <GlassCard style={{ gridColumn: "1 / -1", textAlign: "center", padding: 30 }}>
              <h3 style={{ margin: "0 0 6px" }}>No weak topics flagged</h3>
              <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
                Topics where you miss practice questions automatically appear under "Needs Review".
              </p>
            </GlassCard>
          ) : (
            filteredTopics.map((topic) => {
              const studied = completedIds.includes(topic.id);
              const misses = weakMap[topic.id]?.misses || 0;

              return (
                <GlassCard key={topic.id} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <span className="nv-tag" style={{ textTransform: "capitalize" }}>
                        {topic.level}
                      </span>
                      <span className={`nv-tag ${studied ? "nv-tag--success" : "nv-tag--accent"}`}>
                        {studied ? "Studied" : `+${topic.xp} XP`}
                      </span>
                      {misses > 0 && (
                        <span className="nv-tag nv-tag--warning">Needs review ({misses})</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 style={{ margin: "0 0 6px", fontSize: 18 }}>{topic.title}</h2>
                    <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                      {topic.summary}
                    </p>
                  </div>

                  <div
                    className="nv-glass-subcard"
                    style={{
                      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                      fontSize: 12,
                      color: "var(--accent-strong)",
                    }}
                  >
                    {topic.pattern}
                  </div>

                  <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6 }}>
                    {topic.explanation}
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {topic.examples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="nv-glass-subcard"
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 10,
                          padding: "10px 12px",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: "block", fontSize: 14 }}>{ex.target}</strong>
                          <span style={{ display: "block", fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
                            {ex.reading} · {ex.english}
                          </span>
                        </div>
                        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                          <SpeakButton text={ex.target} language={activeLanguage} rate={speechRate} compact />
                          <button
                            type="button"
                            className="nv-btn nv-btn--ghost nv-btn--xs"
                            onClick={() => tryInChecker(ex.target)}
                          >
                            Check
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      marginTop: "auto",
                      paddingTop: 12,
                      borderTop: "1px solid var(--border-glass)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="nv-btn nv-btn--primary nv-btn--sm"
                        onClick={() => openTopicQuiz(topic)}
                      >
                        <HelpCircle size={14} />
                        <span>Practice</span>
                      </button>

                      <button
                        type="button"
                        className="nv-btn nv-btn--secondary nv-btn--sm"
                        onClick={() => openAiExplain(topic)}
                      >
                        <Sparkles size={14} />
                        <span>AI Deep-Dive</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      className={`nv-btn nv-btn--xs ${studied ? "nv-btn--secondary" : "nv-btn--ghost"}`}
                      onClick={() => toggleGrammarTopic(topic.id, `Studied ${topic.title}`, topic.xp)}
                    >
                      <CheckCircle2 size={13} />
                      <span>{studied ? "Studied" : "Mark Done"}</span>
                    </button>
                  </div>
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {tab === "checker" && (
        <>
          <GlassCard>
            <div className="nv-eyebrow">AI GRAMMAR ENGINE</div>
            <h2 className="nv-panel-title" style={{ marginBottom: 12 }}>
              Analyze a {langMeta.name} sentence
            </h2>

            <textarea
              className="nv-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  checkGrammar();
                }
              }}
              placeholder={langMeta.placeholder}
              rows={4}
              aria-label={`Enter a ${langMeta.name} sentence to analyze`}
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              {examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  className="nv-btn nv-btn--ghost nv-btn--xs"
                  onClick={() => {
                    setInput(ex);
                    setResult(null);
                    setError("");
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
              <button
                type="button"
                className="nv-btn nv-btn--primary"
                disabled={!input.trim() || checking}
                onClick={checkGrammar}
              >
                <Sparkles size={15} />
                <span>{checking ? "Analyzing..." : "Check Grammar"}</span>
              </button>

              <button
                type="button"
                className="nv-btn nv-btn--secondary"
                onClick={() => {
                  setInput("");
                  setResult(null);
                  setError("");
                }}
              >
                <RotateCcw size={14} />
                <span>Clear</span>
              </button>
            </div>
          </GlassCard>

          {error && (
            <div className="nv-alert nv-alert--danger">
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <div>
                <strong style={{ display: "block", marginBottom: 2 }}>AI Connection Error</strong>
                <span>{error}</span>
              </div>
            </div>
          )}

          {result && !checking && (
            <>
              <div className="nv-grid-3">
                <GlassCard>
                  <span className="nv-stat-label">Grammar Score</span>
                  <strong className="nv-stat-value">{result.score}/100</strong>
                  <span className="nv-stat-meta">{result.status}</span>
                </GlassCard>
                <GlassCard>
                  <span className="nv-stat-label">Language</span>
                  <strong className="nv-stat-value" style={{ fontSize: 18 }}>{langMeta.name}</strong>
                  <span className="nv-stat-meta" style={{ textTransform: "capitalize" }}>{activeLevel}</span>
                </GlassCard>
                <GlassCard>
                  <span className="nv-stat-label">Assessment</span>
                  <strong className="nv-stat-value" style={{ fontSize: 18 }}>
                    {result.correct ? "Natural" : "Refinable"}
                  </strong>
                  <span className="nv-stat-meta">AI syntax evaluation</span>
                </GlassCard>
              </div>

              <div className="nv-grid-2">
                <GlassCard>
                  <div className="nv-eyebrow">ORIGINAL INPUT</div>
                  <p style={{ fontSize: 18, fontWeight: 500, margin: "10px 0 0" }}>{input}</p>
                </GlassCard>

                <GlassCard style={{ borderColor: "var(--accent-border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div className="nv-eyebrow">RECOMMENDED FORM</div>
                    <SpeakButton text={result.correction} language={activeLanguage} rate={speechRate} compact />
                  </div>
                  <p style={{ fontSize: 18, fontWeight: 600, margin: "10px 0 0", color: "var(--accent-strong)" }}>
                    {result.correction}
                  </p>
                </GlassCard>
              </div>

              <div className="nv-grid-2">
                <GlassCard>
                  <div className="nv-eyebrow">ENGLISH MEANING</div>
                  <p style={{ margin: "10px 0 0", fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.65 }}>
                    {result.meaning}
                  </p>
                </GlassCard>

                <GlassCard>
                  <div className="nv-eyebrow">EXPLANATION</div>
                  <p style={{ margin: "10px 0 0", fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.65 }}>
                    {result.grammar}
                  </p>
                  {result.issues.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
                      {result.issues.map((issue, idx) => (
                        <span key={idx} className="nv-tag nv-tag--warning">
                          {issue}
                        </span>
                      ))}
                    </div>
                  )}
                </GlassCard>
              </div>
            </>
          )}
        </>
      )}

      {/* TOPIC PRACTICE MODAL */}
      <GlassModal
        open={Boolean(quizTopic)}
        onClose={() => setQuizTopic(null)}
        eyebrow="GRAMMAR DRILL"
        title={quizTopic?.title}
      >
        {quizTopic && activeQuestion && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Question {quizIdx + 1} of {activeQuestions.length}
            </div>
            <strong style={{ fontSize: 16 }}>{activeQuestion.question}</strong>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {activeQuestion.options.map((opt) => {
                const isRight = opt === activeQuestion.answer;
                let cls = "";
                if (quizAnswer) {
                  if (isRight) cls = "is-correct";
                  else if (opt === quizAnswer) cls = "is-incorrect";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(quizAnswer)}
                    className={`nv-answer-option ${cls}`}
                    onClick={() => answerQuiz(opt)}
                  >
                    <span style={{ flex: 1 }}>{opt}</span>
                    {quizAnswer && isRight && <Check size={15} style={{ color: "var(--success)" }} />}
                  </button>
                );
              })}
            </div>

            {quizAnswer && (
              <div className={`nv-alert ${quizAnswer === activeQuestion.answer ? "nv-alert--success" : "nv-alert--danger"}`}>
                <div>
                  <strong style={{ display: "block", marginBottom: 3 }}>
                    {quizAnswer === activeQuestion.answer ? "Correct (+10 XP)" : "Needs Review"}
                  </strong>
                  <span>{activeQuestion.explanation}</span>
                </div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              {quizAnswer && quizIdx < activeQuestions.length - 1 ? (
                <button
                  type="button"
                  className="nv-btn nv-btn--primary nv-btn--sm"
                  onClick={() => {
                    setQuizIdx((i) => i + 1);
                    setQuizAnswer(null);
                  }}
                >
                  <span>Next</span>
                  <ArrowRight size={14} />
                </button>
              ) : (
                <button type="button" className="nv-btn nv-btn--secondary nv-btn--sm" onClick={() => setQuizTopic(null)}>
                  Close
                </button>
              )}
            </div>
          </div>
        )}
      </GlassModal>

      {/* AI TOPIC DEEP-DIVE MODAL */}
      <GlassModal
        open={Boolean(aiExplainModal)}
        onClose={() => setAiExplainModal(null)}
        eyebrow="AI GRAMMAR COACH"
        title={aiExplainModal?.title}
      >
        {aiExplainLoading ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 0" }}>
            <div className="nv-typing-dots">
              <span />
              <span />
              <span />
            </div>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
              Generating personalized {langMeta.name} explanation...
            </span>
          </div>
        ) : aiExplainModal?.error ? (
          <div className="nv-alert nv-alert--danger">
            <AlertCircle size={16} />
            <span>{aiExplainModal.error}</span>
          </div>
        ) : aiExplainModal?.data ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {aiExplainModal.data.reply && (
              <div className="nv-glass-subcard">
                <span className="nv-eyebrow">CORE PATTERN</span>
                <p style={{ margin: "6px 0 0", fontSize: 16, fontWeight: 600 }}>
                  {aiExplainModal.data.reply}
                </p>
              </div>
            )}
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>
              {aiExplainModal.data.explanation}
            </p>
            {aiExplainModal.data.commonMistake && (
              <div className="nv-alert nv-alert--warning">
                <div>
                  <strong style={{ display: "block", fontSize: 12 }}>Common Mistake</strong>
                  <span style={{ fontSize: 12 }}>{aiExplainModal.data.commonMistake}</span>
                </div>
              </div>
            )}
            {aiExplainModal.data.examples?.length > 0 && (
              <div>
                <span className="nv-eyebrow">AI EXAMPLES</span>
                {aiExplainModal.data.examples.map((ex, i) => (
                  <div key={i} className="nv-example-chip">
                    {ex}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </GlassModal>
    </section>
  );
}
