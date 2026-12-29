import React, { useMemo, useState } from "react";
import { BookMarked, Check, Heart, Layers, RotateCw, Search, Sparkles } from "lucide-react";
import { VOCABULARY_DECKS, getLanguageMeta } from "../data/curriculum";
import { useNovaraStore } from "../store/useNovaraStore";
import { SRS_RATINGS, formatNextReview, isCardDue } from "../utils/srs";
import {
  AnimatedProgressBar,
  GlassCard,
  GlassModal,
  LanguageBadge,
  SpeakButton,
} from "../components/GlassUI";

export default function Vocabulary({ addXP, masteredWords: propMastered, masterWord }) {
  const {
    state,
    reviewSrsWord,
    toggleFavouriteWord,
    addDictionaryWord,
    recordQuizResult,
  } = useNovaraStore();

  const activeLanguage = state?.activeLanguage || "Japanese";
  const langMeta = getLanguageMeta(activeLanguage);
  const speechRate = state?.settings?.speechRate ?? 0.9;

  const deck = VOCABULARY_DECKS[activeLanguage] || VOCABULARY_DECKS.Japanese;
  const srsMap = state?.srsByLang?.[activeLanguage] || {};
  const favIds = Array.isArray(state?.favouriteWordsByLang?.[activeLanguage])
    ? state.favouriteWordsByLang[activeLanguage]
    : [];

  const masteredIdList = Array.isArray(propMastered)
    ? propMastered
    : Array.isArray(state?.masteredWords)
    ? state.masteredWords
    : [];

  const words = useMemo(() => {
    const evalNow = Date.now();
    return deck.map((word, idx) => {
      const srs = srsMap[word.id] || null;
      return {
        ...word,
        difficulty: idx < 4 ? "Beginner" : idx < 8 ? "Elementary" : "Intermediate",
        mastered: masteredIdList.includes(word.id),
        favourite: favIds.includes(word.id),
        srs,
        due: isCardDue(srs, evalNow),
        nextLabel: formatNextReview(srs, evalNow),
      };
    });
  }, [deck, masteredIdList, favIds, srsMap]);

  const dueQueue = useMemo(() => words.filter((w) => w.due), [words]);
  const categories = useMemo(() => ["All", ...new Set(deck.map((w) => w.category))], [deck]);

  const [tab, setTab] = useState("browse");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedWord, setSelectedWord] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);

  // SRS Flashcard session state
  const [srsIndex, setSrsIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return words.filter((word) => {
      const matchesSearch =
        !q ||
        word.term.toLowerCase().includes(q) ||
        word.reading.toLowerCase().includes(q) ||
        word.meaning.toLowerCase().includes(q);
      const matchesCategory = category === "All" || word.category === category;
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Mastered" && word.mastered) ||
        (statusFilter === "Due" && word.due) ||
        (statusFilter === "Favourites" && word.favourite);
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [words, search, category, statusFilter]);

  const masteredCount = words.filter((w) => w.mastered).length;
  const masteryPct = words.length ? Math.round((masteredCount / words.length) * 100) : 0;

  const activeSrsWord =
    dueQueue.length > 0 ? dueQueue[srsIndex % dueQueue.length] : null;

  function handleSrsRate(quality) {
    if (!activeSrsWord) return;
    const prevQueueLen = dueQueue.length;
    reviewSrsWord(activeSrsWord.id, quality, quality >= 3 ? 8 : 3);
    setFlipped(false);
    // Rated cards leave dueQueue immediately, so keep index aligned on the next card.
    setSrsIndex((prev) => {
      const nextLen = Math.max(0, prevQueueLen - 1);
      if (nextLen === 0) return 0;
      const currentPos = prev % prevQueueLen;
      return currentPos >= nextLen ? 0 : currentPos;
    });
  }

  function handleSaveToDict(word) {
    addDictionaryWord({
      language: activeLanguage,
      term: word.term,
      reading: word.reading,
      meaning: word.meaning,
      example: word.example,
      favourite: word.favourite,
      source: "vocabulary",
    });
    setSavedNotice(`Added "${word.term}" to Personal Dictionary.`);
    setTimeout(() => setSavedNotice(""), 2400);
  }

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <Layers size={13} />
            <span>SMART VOCABULARY & SRS</span>
          </div>
          <h1 className="nv-page-title">{langMeta.name} Vocabulary</h1>
          <p className="nv-page-subtitle">
            SM-2 spaced-repetition flashcards, favourites, difficulty labels, and active recall
            quizzes.
          </p>
        </div>

        <LanguageBadge language={activeLanguage} showNative />
      </div>

      {savedNotice && (
        <div className="nv-alert nv-alert--success">
          <span>{savedNotice}</span>
        </div>
      )}

      {/* MASTERY & SRS OVERVIEW */}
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
            <span className="nv-eyebrow">SM-2 MEMORY SCHEDULE</span>
            <h2 className="nv-panel-title">
              {masteredCount}/{words.length} mastered · {dueQueue.length} due for revision
            </h2>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <strong style={{ fontSize: 24 }}>{masteryPct}%</strong>
            <button
              type="button"
              className="nv-btn nv-btn--primary nv-btn--sm"
              onClick={() => setShowQuiz(true)}
              disabled={words.length < 4}
            >
              <Sparkles size={14} />
              <span>Quick Quiz</span>
            </button>
          </div>
        </div>
        <AnimatedProgressBar value={masteryPct} label="Vocabulary mastery" tone="success" />
      </GlassCard>

      {/* TABS */}
      <div className="nv-pill-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "browse"}
          className={`nv-pill-tab ${tab === "browse" ? "is-active" : ""}`}
          onClick={() => setTab("browse")}
        >
          Collection ({words.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "srs"}
          className={`nv-pill-tab ${tab === "srs" ? "is-active" : ""}`}
          onClick={() => {
            setTab("srs");
            setFlipped(false);
          }}
        >
          SRS Flashcards ({dueQueue.length} due)
        </button>
      </div>

      {/* TAB 1: COLLECTION */}
      {tab === "browse" && (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ position: "relative" }}>
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                  pointerEvents: "none",
                }}
              />
              <input
                className="nv-input"
                style={{ paddingLeft: 40 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${langMeta.name} words, readings, or meanings...`}
                aria-label="Search vocabulary"
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
              <div className="nv-pill-tabs">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`nv-pill-tab ${category === cat ? "is-active" : ""}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="nv-pill-tabs">
                {["All", "Due", "Mastered", "Favourites"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`nv-pill-tab ${statusFilter === st ? "is-active" : ""}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="nv-vocab-grid">
            {filteredWords.map((word) => (
              <GlassCard
                key={word.id}
                hover
                onClick={() => setSelectedWord(word)}
                style={{ cursor: "pointer", display: "flex", flexDirection: "column", gap: 10 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                    <span className="nv-tag">{word.difficulty}</span>
                    <span className={`nv-tag ${word.mastered ? "nv-tag--success" : "nv-tag--accent"}`}>
                      {word.nextLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="nv-icon-btn"
                    style={{ width: 28, height: 28, flexBasis: 28 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavouriteWord(word.id);
                    }}
                    aria-label={word.favourite ? "Remove favourite" : "Favourite word"}
                  >
                    <Heart
                      size={13}
                      style={{
                        color: word.favourite ? "var(--danger)" : "var(--text-muted)",
                        fill: word.favourite ? "var(--danger)" : "none",
                      }}
                    />
                  </button>
                </div>

                <div>
                  <strong style={{ display: "block", fontSize: 22 }}>{word.term}</strong>
                  <span style={{ display: "block", fontSize: 12, color: "var(--accent-strong)", marginTop: 2 }}>
                    {word.reading}
                  </span>
                  <span style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginTop: 6 }}>
                    {word.meaning}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <SpeakButton text={word.term} language={activeLanguage} rate={speechRate} compact />
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="nv-btn nv-btn--ghost nv-btn--xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveToDict(word);
                      }}
                      title="Save to Personal Dictionary"
                    >
                      <BookMarked size={12} />
                    </button>
                    {!word.mastered && (
                      <button
                        type="button"
                        className="nv-btn nv-btn--primary nv-btn--xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          masterWord(word.id, 10);
                        }}
                      >
                        <Check size={12} />
                        <span>Master</span>
                      </button>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </>
      )}

      {/* TAB 2: SM-2 FLASHCARD REVISION */}
      {tab === "srs" && (
        <GlassCard style={{ maxWidth: 680, margin: "0 auto", width: "100%", textAlign: "center", padding: "32px 24px" }}>
          {dueQueue.length === 0 ? (
            <>
              <div className="nv-eyebrow">ALL CAUGHT UP</div>
              <h2 className="nv-panel-title" style={{ fontSize: 24, margin: "10px 0 8px" }}>
                Zero cards due right now
              </h2>
              <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 20 }}>
                Every {langMeta.name} word in your deck is scheduled for future SM-2 review. You can
                still practice any card via Quick Quiz.
              </p>
              <button type="button" className="nv-btn nv-btn--primary" onClick={() => setShowQuiz(true)}>
                Launch Quick Quiz
              </button>
            </>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span className="nv-tag">{activeSrsWord.category}</span>
                <span className="nv-tag nv-tag--accent">{dueQueue.length} remaining due</span>
              </div>

              <div style={{ fontSize: "clamp(32px, 5vw, 48px)", fontWeight: 700, margin: "14px 0 6px" }}>
                {activeSrsWord.term}
              </div>
              <div style={{ fontSize: 14, color: "var(--accent-strong)", marginBottom: 14 }}>
                {activeSrsWord.reading}
              </div>

              <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 20 }}>
                <SpeakButton text={activeSrsWord.term} language={activeLanguage} rate={speechRate} />
                <button
                  type="button"
                  className="nv-btn nv-btn--secondary nv-btn--sm"
                  onClick={() => setFlipped((f) => !f)}
                >
                  <RotateCw size={14} />
                  <span>{flipped ? "Hide Answer" : "Reveal Meaning"}</span>
                </button>
              </div>

              {flipped && (
                <div className="nv-glass-subcard" style={{ marginBottom: 20, textAlign: "left" }}>
                  <strong style={{ display: "block", fontSize: 18 }}>{activeSrsWord.meaning}</strong>
                  <p style={{ margin: "8px 0 2px", fontSize: 14 }}>{activeSrsWord.example}</p>
                  <small style={{ color: "var(--text-muted)" }}>{activeSrsWord.exampleMeaning}</small>
                </div>
              )}

              <div>
                <div className="nv-eyebrow" style={{ marginBottom: 10 }}>
                  RATE YOUR RECALL (SM-2 INTERVAL)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8 }}>
                  {SRS_RATINGS.map((rating) => (
                    <button
                      key={rating.quality}
                      type="button"
                      className="nv-btn nv-btn--secondary"
                      onClick={() => handleSrsRate(rating.quality)}
                      style={{ flexDirection: "column", height: "auto", padding: "10px 8px", gap: 2 }}
                    >
                      <strong>{rating.label}</strong>
                      <small style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 500 }}>
                        {rating.hint}
                      </small>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </GlassCard>
      )}

      {/* DETAIL MODAL */}
      <GlassModal
        open={Boolean(selectedWord)}
        onClose={() => setSelectedWord(null)}
        eyebrow={`${langMeta.name.toUpperCase()} · ${selectedWord?.difficulty?.toUpperCase() || ""}`}
        title={selectedWord?.term}
      >
        {selectedWord && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <div style={{ fontSize: 14, color: "var(--accent-strong)", fontWeight: 600 }}>
                {selectedWord.reading}
              </div>
              <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4 }}>
                {selectedWord.meaning}
              </div>
            </div>

            <div className="nv-glass-subcard">
              <span className="nv-eyebrow">EXAMPLE IN CONTEXT</span>
              <p style={{ margin: "6px 0 4px", fontSize: 15, fontWeight: 500 }}>
                {selectedWord.example}
              </p>
              <small style={{ color: "var(--text-muted)" }}>{selectedWord.exampleMeaning}</small>
            </div>

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
              <SpeakButton text={selectedWord.term} language={activeLanguage} rate={speechRate} />
              <button
                type="button"
                className="nv-btn nv-btn--secondary nv-btn--sm"
                onClick={() => handleSaveToDict(selectedWord)}
              >
                <BookMarked size={14} />
                <span>Save to Dictionary</span>
              </button>
              {!selectedWord.mastered && (
                <button
                  type="button"
                  className="nv-btn nv-btn--primary nv-btn--sm"
                  onClick={() => {
                    masterWord(selectedWord.id, 10);
                    setSelectedWord(null);
                  }}
                >
                  Mark Mastered
                </button>
              )}
            </div>
          </div>
        )}
      </GlassModal>

      {/* QUIZ MODAL */}
      <GlassModal
        open={showQuiz}
        onClose={() => setShowQuiz(false)}
        eyebrow="RECALL DRILL"
        title={`${langMeta.name} Vocabulary Quiz`}
        maxWidth={580}
      >
        {showQuiz && (
          <VocabularyQuiz
            words={words}
            close={() => setShowQuiz(false)}
            addXP={addXP}
            recordQuizResult={recordQuizResult}
            language={activeLanguage}
          />
        )}
      </GlassModal>
    </section>
  );
}

function buildQuizItems(words) {
  const quizLength = Math.min(5, words.length);
  return words.slice(0, quizLength).map((word) => {
    const distractors = words
      .filter((w) => w.id !== word.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((w) => w.meaning);
    return {
      id: word.id,
      term: word.term,
      reading: word.reading,
      meaning: word.meaning,
      options: [word.meaning, ...distractors].sort(() => Math.random() - 0.5),
    };
  });
}

function VocabularyQuiz({ words, close, addXP, recordQuizResult, language }) {
  const [quizItems] = useState(() => buildQuizItems(words));
  const quizLength = quizItems.length;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = quizItems[index] || quizItems[0];
  const options = current?.options || [];

  function answer(option) {
    if (selected) return;
    setSelected(option);
    if (option === current.meaning) {
      setScore((prev) => prev + 1);
    }
  }

  function next() {
    if (index >= quizLength - 1) {
      recordQuizResult?.("vocab", `${language} Vocabulary Quiz`, score, quizLength, language);
      addXP?.(score * 10, {
        kind: "vocab",
        title: `Completed ${language} Vocabulary Quiz (${score}/${quizLength})`,
        language,
      });
      setFinished(true);
      return;
    }
    setIndex((prev) => prev + 1);
    setSelected(null);
  }

  if (finished) {
    return (
      <div style={{ textAlign: "center", padding: "12px 0" }}>
        <div className="nv-eyebrow">QUIZ COMPLETE</div>
        <h3 style={{ fontSize: 26, margin: "8px 0" }}>
          {score}/{quizLength} Correct
        </h3>
        <p style={{ color: "var(--text-muted)", marginBottom: 20 }}>
          Earned +{score * 10} XP for {language} recall practice.
        </p>
        <button type="button" className="nv-btn nv-btn--primary" onClick={close}>
          Done
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-muted)" }}>
        <span>
          Question {index + 1} of {quizLength}
        </span>
        <span>Score: {score}</span>
      </div>

      <div>
        <div style={{ fontSize: 32, fontWeight: 700 }}>{current.term}</div>
        <div style={{ fontSize: 13, color: "var(--accent-strong)", marginTop: 4 }}>
          {current.reading}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {options.map((opt) => {
          const isRight = opt === current.meaning;
          let cls = "";
          if (selected) {
            if (isRight) cls = "is-correct";
            else if (opt === selected) cls = "is-incorrect";
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={Boolean(selected)}
              className={`nv-answer-option ${cls}`}
              onClick={() => answer(opt)}
            >
              <span style={{ flex: 1 }}>{opt}</span>
              {selected && isRight && <Check size={15} style={{ color: "var(--success)" }} />}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
          {selected
            ? selected === current.meaning
              ? "Correct (+10 XP)"
              : `Answer: ${current.meaning}`
            : "Select the matching meaning"}
        </span>
        <button
          type="button"
          className="nv-btn nv-btn--primary nv-btn--sm"
          disabled={!selected}
          onClick={next}
        >
          {index >= quizLength - 1 ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}
