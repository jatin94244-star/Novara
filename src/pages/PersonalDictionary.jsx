import React, { useMemo, useState } from "react";
import { BookMarked, Check, Heart, Plus, Search, Trash2 } from "lucide-react";
import { LANGUAGES, getLanguageMeta } from "../data/curriculum";
import { useNovaraStore } from "../store/useNovaraStore";
import {
  GlassCard,
  GlassDropdown,
  GlassModal,
  LanguageBadge,
  SpeakButton,
} from "../components/GlassUI";

export default function PersonalDictionary() {
  const {
    state,
    addDictionaryWord,
    removeDictionaryWord,
    toggleDictionaryFavourite,
    markDictionaryReviewed,
    updateDictionaryWord,
  } = useNovaraStore();

  const activeLanguage = state?.activeLanguage || "Japanese";
  const speechRate = state?.settings?.speechRate ?? 0.9;
  const entries = Array.isArray(state?.personalDictionary) ? state.personalDictionary : [];

  const [langFilter, setLangFilter] = useState("all");
  const [favOnly, setFavOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const [form, setForm] = useState({
    language: activeLanguage,
    term: "",
    reading: "",
    meaning: "",
    example: "",
    notes: "",
    favourite: false,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      const langOk = langFilter === "all" || item.language === langFilter;
      const favOk = !favOnly || item.favourite;
      const qOk =
        !q ||
        item.term.toLowerCase().includes(q) ||
        (item.reading || "").toLowerCase().includes(q) ||
        (item.meaning || "").toLowerCase().includes(q) ||
        (item.notes || "").toLowerCase().includes(q);
      return langOk && favOk && qOk;
    });
  }, [entries, langFilter, favOnly, search]);

  function handleAdd(e) {
    e.preventDefault();
    if (!form.term.trim()) return;
    addDictionaryWord({ ...form, source: "manual" });
    setForm({
      language: activeLanguage,
      term: "",
      reading: "",
      meaning: "",
      example: "",
      notes: "",
      favourite: false,
    });
    setAddOpen(false);
  }

  function handleSaveNotes(e) {
    e.preventDefault();
    if (!editItem) return;
    updateDictionaryWord(editItem.id, {
      meaning: editItem.meaning,
      example: editItem.example,
      notes: editItem.notes,
    });
    setEditItem(null);
  }

  const languageOptions = [
    { value: "all", label: "All Languages" },
    ...LANGUAGES.map((l) => ({ value: l.name, label: l.name, badge: l.code })),
  ];

  return (
    <section className="nv-page">
      <div className="nv-page-header">
        <div>
          <div className="nv-eyebrow">
            <BookMarked size={13} />
            <span>PERSONAL LEXICON</span>
          </div>
          <h1 className="nv-page-title">Personal Dictionary</h1>
          <p className="nv-page-subtitle">
            Save words from AI Tutor, Roleplay, Vocabulary, or manually add expressions with
            personal notes and example sentences.
          </p>
        </div>

        <button
          type="button"
          className="nv-btn nv-btn--primary"
          onClick={() => {
            setForm((f) => ({ ...f, language: activeLanguage }));
            setAddOpen(true);
          }}
        >
          <Plus size={15} />
          <span>Add Word</span>
        </button>
      </div>

      {/* FILTERS */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: "1 1 240px" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: 13,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            className="nv-input"
            style={{ paddingLeft: 38 }}
            placeholder="Search saved words, meanings, or notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <GlassDropdown
          value={langFilter}
          options={languageOptions}
          onChange={setLangFilter}
          ariaLabel="Filter dictionary by language"
        />

        <button
          type="button"
          className={`nv-btn nv-btn--sm ${favOnly ? "nv-btn--primary" : "nv-btn--secondary"}`}
          onClick={() => setFavOnly((f) => !f)}
        >
          <Heart size={14} />
          <span>Favourites</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <GlassCard style={{ textAlign: "center", padding: "36px 20px" }}>
          <h2 className="nv-panel-title">Your Personal Dictionary is empty</h2>
          <p style={{ margin: "6px auto 16px", maxWidth: 460, fontSize: 13, color: "var(--text-muted)" }}>
            Add custom words here or save expressions directly while chatting with the AI Tutor,
            practicing Roleplay, or browsing Vocabulary.
          </p>
          <button type="button" className="nv-btn nv-btn--secondary" onClick={() => setAddOpen(true)}>
            <Plus size={14} />
            <span>Add First Entry</span>
          </button>
        </GlassCard>
      ) : (
        <div className="nv-vocab-grid">
          {filtered.map((item) => {
            const meta = getLanguageMeta(item.language);
            return (
              <GlassCard key={item.id} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <LanguageBadge language={meta.name} size="sm" />
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="nv-icon-btn"
                      style={{ width: 28, height: 28, flexBasis: 28 }}
                      onClick={() => toggleDictionaryFavourite(item.id)}
                      aria-label="Toggle favourite"
                    >
                      <Heart
                        size={13}
                        style={{
                          color: item.favourite ? "var(--danger)" : "var(--text-muted)",
                          fill: item.favourite ? "var(--danger)" : "none",
                        }}
                      />
                    </button>
                    <button
                      type="button"
                      className="nv-icon-btn"
                      style={{ width: 28, height: 28, flexBasis: 28 }}
                      onClick={() => removeDictionaryWord(item.id)}
                      aria-label="Delete word"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div>
                  <strong style={{ display: "block", fontSize: 20 }}>{item.term}</strong>
                  {item.reading && (
                    <span style={{ display: "block", fontSize: 12, color: "var(--accent-strong)", marginTop: 2 }}>
                      {item.reading}
                    </span>
                  )}
                  {item.meaning && (
                    <span style={{ display: "block", fontSize: 14, color: "var(--text-secondary)", marginTop: 5 }}>
                      {item.meaning}
                    </span>
                  )}
                </div>

                {item.example && (
                  <div className="nv-glass-subcard" style={{ padding: "8px 10px", fontSize: 12 }}>
                    {item.example}
                  </div>
                )}

                {item.notes && (
                  <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
                    Note: {item.notes}
                  </p>
                )}

                <div
                  style={{
                    marginTop: "auto",
                    paddingTop: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <SpeakButton text={item.term} language={item.language} rate={speechRate} compact />
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="nv-btn nv-btn--ghost nv-btn--xs"
                      onClick={() => setEditItem(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="nv-btn nv-btn--secondary nv-btn--xs"
                      onClick={() => markDictionaryReviewed(item.id)}
                    >
                      <Check size={12} />
                      <span>Review (+5 XP)</span>
                    </button>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* ADD MODAL */}
      <GlassModal open={addOpen} onClose={() => setAddOpen(false)} eyebrow="NEW ENTRY" title="Add to Dictionary">
        <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="nv-eyebrow">Language</span>
            <GlassDropdown
              value={form.language}
              options={LANGUAGES.map((l) => ({ value: l.name, label: l.name, badge: l.code }))}
              onChange={(l) => setForm({ ...form, language: l })}
              ariaLabel="Entry language"
              align="right"
            />
          </div>
          <input
            className="nv-input"
            placeholder="Word or phrase *"
            value={form.term}
            onChange={(e) => setForm({ ...form, term: e.target.value })}
            required
          />
          <input
            className="nv-input"
            placeholder="Reading / pronunciation"
            value={form.reading}
            onChange={(e) => setForm({ ...form, reading: e.target.value })}
          />
          <input
            className="nv-input"
            placeholder="Meaning / translation"
            value={form.meaning}
            onChange={(e) => setForm({ ...form, meaning: e.target.value })}
          />
          <input
            className="nv-input"
            placeholder="Example sentence"
            value={form.example}
            onChange={(e) => setForm({ ...form, example: e.target.value })}
          />
          <textarea
            className="nv-textarea"
            rows={2}
            placeholder="Personal notes or grammar reminder"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="nv-btn nv-btn--secondary nv-btn--sm" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="nv-btn nv-btn--primary nv-btn--sm">
              Save Word
            </button>
          </div>
        </form>
      </GlassModal>

      {/* EDIT MODAL */}
      <GlassModal open={Boolean(editItem)} onClose={() => setEditItem(null)} eyebrow="EDIT ENTRY" title={editItem?.term}>
        {editItem && (
          <form onSubmit={handleSaveNotes} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <input
              className="nv-input"
              placeholder="Meaning"
              value={editItem.meaning}
              onChange={(e) => setEditItem({ ...editItem, meaning: e.target.value })}
            />
            <input
              className="nv-input"
              placeholder="Example sentence"
              value={editItem.example}
              onChange={(e) => setEditItem({ ...editItem, example: e.target.value })}
            />
            <textarea
              className="nv-textarea"
              rows={3}
              placeholder="Personal notes"
              value={editItem.notes}
              onChange={(e) => setEditItem({ ...editItem, notes: e.target.value })}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="nv-btn nv-btn--secondary nv-btn--sm" onClick={() => setEditItem(null)}>
                Cancel
              </button>
              <button type="submit" className="nv-btn nv-btn--primary nv-btn--sm">
                Update Entry
              </button>
            </div>
          </form>
        )}
      </GlassModal>
    </section>
  );
}
