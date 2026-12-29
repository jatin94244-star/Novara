# NOVARA AI contracts (Phase 0)

Frozen contracts for `POST /api/ai` and a compatibility map to existing endpoints.

This document is the source of truth for Phase 1. It does not change runtime behavior.

**Out of scope here:** Vite proxy, frontend URL changes, `AIService` wiring, pronunciation implementation, deleting `/api/chat` or `/api/grammar`.

---

## `POST /api/ai` request

```json
{
  "mode": "tutor | conversation | grammar",
  "language": "ja",
  "message": "string",
  "scenario": "string | null",
  "history": [{ "role": "user | assistant", "content": "string" }],
  "context": { "level": "string | null", "lessonId": "number | null" }
}
```

| Field | Rules |
|---|---|
| `mode` | Required on `/api/ai`. One of `tutor`, `conversation`, `grammar`. |
| `language` | ISO preferred (`ja`). Also accept display names (`Japanese`) and ids (`japanese`). Normalize to ISO. Default if missing: `ja` (matches today’s Japanese-only server). |
| `message` | Required non-empty string after trim. Learner text / tutor question. |
| `scenario` | Optional. Conversation scene title (e.g. `Café`) or tutor tag (today: `free_tutor`). `null` if unused. |
| `history` | Optional. Prior turns only. Each item `role` is `user` or `assistant`. Tutor UIs that use `ai` internally must map to `assistant` before send (current Tutor already does this for `/api/chat`). |
| `context` | Optional. `level` and `lessonId` reserved for later personalization. |

### Reserved mode (not implemented in Phase 1)

`pronunciation` is named as reserved. If sent to `/api/ai` in Phase 1, reject with `ok: false` and `code: "UNSUPPORTED"`. Do not send audio to the LLM adapter.

---

## Success envelope

```json
{
  "ok": true,
  "mode": "tutor",
  "provider": "cloudflare",
  "model": "string",
  "data": {}
}
```

| Field | Meaning |
|---|---|
| `ok` | Always `true` on this envelope. |
| `mode` | Echo of the request mode. |
| `provider` | `"cloudflare"` for the current Workers AI provider. |
| `model` | Model id used for the call (e.g. `@cf/meta/llama-3.1-8b-fast-v2`). |
| `data` | Mode-specific object. Shape below. |

---

## Mode-specific `data`

### `tutor`

```json
{
  "reply": "string",
  "explanation": "string",
  "correction": "string | null",
  "tip": "string | null",
  "followUp": "string | null",
  "examples": []
}
```

- `reply` — tutor-facing answer (today’s `reply` / `japanese` / `content`).
- `explanation` — English teaching text (today’s `english`).
- `examples` — `[]` until a later phase uses it.
- `score` is **not** a required tutor field. Optional only if the learner produced target-language text worth scoring.

### `conversation`

```json
{
  "utterance": "string",
  "translation": "string",
  "correction": "string | null",
  "tip": "string | null",
  "followUp": "string | null",
  "score": null
}
```

- `utterance` — partner speech (today’s `reply` / `japanese`). Do not reuse tutor `explanation` as the spoken line.
- `translation` — today’s `english`.
- `score` — `number` or `null`. Do **not** invent a score on parse failure.

### `grammar`

```json
{
  "original": "string",
  "corrected": "string",
  "correct": true,
  "explanation": "string",
  "translation": "string",
  "score": null,
  "issues": []
}
```

- Do **not** reuse conversation `reply` as the grammar result on `/api/ai`.
- `issues` — `[]` in Phase 1.
- If the model omits `correct`, derive it: `corrected` equals `original` after trim.
- `score` — `number` or `null`. Do **not** invent a score on parse failure for `/api/ai`.

---

## Error envelope

```json
{
  "ok": false,
  "code": "VALIDATION | UPSTREAM | PARSE | RATE_LIMIT | UNSUPPORTED",
  "error": "safe string"
}
```

| `code` | When |
|---|---|
| `VALIDATION` | Missing/empty `message`, invalid `mode`, over-limit payload. |
| `UPSTREAM` | Provider/env/network/Cloudflare failure. |
| `PARSE` | Unusable model output for the requested mode (especially grammar on `/api/ai`). |
| `RATE_LIMIT` | Reserved; not required in Phase 1. |
| `UNSUPPORTED` | Reserved `pronunciation` (and any unknown future mode). |

- `error` is a safe, user-facing string. No API tokens, no raw Cloudflare dumps.
- **No `details` field on `/api/ai`.**
- Legacy routes (`/api/chat`, Express `/api/grammar`) keep their **current** error JSON, including Express `details` on 500s.

---

## Limits

Enforced on **`/api/ai` only** in Phase 1. Legacy routes stay as they are today unless an adapter explicitly reuses the same clamps for history length (current chat already slices 12).

| Limit | Value |
|---|---|
| `message` | max 2000 characters |
| `history` | max 12 turns |
| each `history[].content` | max 2000 characters |
| `mode` | required on `/api/ai` |

Empty `message` after trim is invalid (legacy `/api/chat` already 400s).

---

## Compatibility map

Existing UIs and Express routes must keep working. They do **not** switch to `/api/ai` in Phase 0/1.

### Callers that use Vercel `POST /api/chat` (`api/chat.js`)

**Today’s request (must remain accepted):**

```json
{
  "message": "string",
  "mode": "tutor | conversation | grammar",
  "scenario": "string",
  "messages": [{ "role": "user | assistant", "content": "string" }],
  "language": "Japanese",
  "languageId": "japanese"
}
```

- Missing `mode` defaults to `"conversation"` (current `api/chat.js`).
- Extra `language` / `languageId` remain accepted; the live server currently ignores them for prompting.

**Today’s success fields (must remain):**

```json
{
  "ok": true,
  "reply": "",
  "japanese": "",
  "english": "",
  "correction": null,
  "tip": null,
  "score": null,
  "followUp": null
}
```

**Map from `/api/ai` `data` if a legacy adapter is used:**

| Legacy field | Source |
|---|---|
| `reply` | `data.reply` or `data.utterance` or `data.corrected` |
| `japanese` | same as `reply` |
| `english` | `data.explanation` or `data.translation` |
| `correction` | `data.correction` or `null` |
| `tip` | `data.tip` |
| `score` | `data.score` (`number` or `null`) |
| `followUp` | `data.followUp` |

**UI field reads that this map must satisfy:**

| Screen | Reads |
|---|---|
| Tutor | `ok`, `reply` (via unwrap), `english`, `correction`, `tip`, `score`, `followUp` |
| Conversation | `ok`, `reply` or `japanese`, `english`, `correction`, `tip`, `score`, `followUp` |
| Grammar | `ok`, `score`, `correction` or `reply`, `english`, `tip` |

### `server.js` `POST /api/chat`

**Today’s success shape (must remain):**

```json
{
  "japanese": "",
  "english": "",
  "correction": null,
  "score": 80,
  "scenario": "general"
}
```

- No `ok`, no `reply`, no `tip` / `followUp`.
- `score` may stay defaulted **only on this legacy route** (today: **80** on parse failure / missing number).
- 400: `{ "error": "Message is required" }`
- 500: `{ "error": "AI server error", "details": "<message>" }`

### `server.js` `POST /api/grammar`

**Today’s request:** `{ "text": "string", "language": "Japanese" }` — still reads **`text`**, not `message`.

**Today’s success shape (must remain):**

```json
{
  "correct": true,
  "original": "original sentence",
  "corrected": "corrected sentence",
  "explanation": "simple explanation",
  "english": "English meaning",
  "score": 90
}
```

- 400: `{ "error": "Text is required" }`
- 500: `{ "error": "Grammar AI server error", "details": "<message>" }`
- Parse failure today still returns a body with `score: 70` and `explanation: "Novara could not format the result."`

**Map from `/api/ai` grammar `data`:**

| Legacy field | Source |
|---|---|
| `correct` | `data.correct` |
| `original` | `data.original` |
| `corrected` | `data.corrected` |
| `explanation` | `data.explanation` |
| `english` | `data.translation` |
| `score` | `data.score` (legacy may still default **70** on parse fail) |

### Frontend (unchanged in Phase 0/1)

| Screen | Endpoint |
|---|---|
| Tutor | `https://novara-ruby.vercel.app/api/chat` |
| Conversation | `https://novara-ruby.vercel.app/api/chat` |
| Grammar | relative `POST /api/chat` |

Do not retarget these until a later phase.

---

## Environment (documented only)

Server-side:

- `CLOUDFLARE_ACCOUNT_ID` (required for live AI)
- `CLOUDFLARE_API_TOKEN` (required for live AI)
- `CLOUDFLARE_AI_MODEL` (optional; default for the unified provider should match current Vercel chat: `@cf/meta/llama-3.1-8b-fast-v2`)

No AI keys in the frontend. No `.env` changes in Phase 0.

---

## Phase 0 exit

- This file is the frozen contract.
- No runtime files were required to change.
- Phase 1 implements `lib/ai/*`, `POST /api/ai`, and thin wrappers around existing `/api/chat` and `/api/grammar` without deleting those APIs.
