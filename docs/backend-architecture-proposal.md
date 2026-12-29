# NOVARA 2.0 — Production Backend & Data Persistence Proposal

This document defines the recommended **Stage 2 backend architecture** for migrating NOVARA from browser `localStorage` persistence (`"novara-state"`, `schemaVersion: 2`) to an authenticated, multi-device, server-verified persistence layer. Existing client-side features continue operating offline/locally via `useNovaraStore` while `/api/ai` enforces all Cloudflare credentials strictly server-side.

---

## 1. Current Architecture Baseline (Stage 1 — Preserved)

- **AI Proxy (`server.js`, `api/ai.js`, `lib/ai/*`)**: Holds `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` exclusively on the server, validates request payloads via strict allowlists (`SUPPORTED_MODES`, `VALID_LEVELS`, `VALID_TASKS`), enforces 16 KB body caps, applies `cleanLabel`/`stripControlChars`/`clampText` sanitization before prompt construction, and normalizes model JSON outputs server-side.
- **Client State (`src/store/useNovaraStore.js`)**: Stores user profile, per-language mastery, SM-2 SRS card intervals (`srsByLang`), personal dictionary (`personalDictionary`), weak grammar tracking (`weakGrammarByLang`), speaking/listening/quiz histories, daily challenge completion keys (`completedKeys`), study plans (`studyPlan`), measured `totalStudySeconds`, and privacy controls (`saveTutorHistory`, `trackAnalytics`) under `localStorage["novara-state"]`.
- **Intentional Limits Disclosed**: Without user accounts and server persistence, XP totals, daily challenge cooldowns, and rate limits live per-browser / per-IP-instance rather than per-authenticated account.

---

## 2. Target Production Stack (Stage 2)

| Layer | Recommended Technology | Security & Isolation Role |
| :--- | :--- | :--- |
| **Authentication** | Supabase Auth or Auth.js (PKCE OAuth + Email Magic Link) | Verified `user.id` (`sub`), short-lived access tokens or `HttpOnly; SameSite=Lax; Secure` session cookies. |
| **Database** | Managed PostgreSQL (Supabase / Neon) with Row-Level Security (RLS) | Enforces `auth.uid() = user_id` on every table so tenants cannot read or mutate other learners' records. |
| **API Layer** | Stateless serverless/Node handlers (`/api/*`) reusing `lib/security.js` | Validates Zod/allowlist schemas, recomputes XP/streak rewards server-side, checks idempotency keys. |
| **Rate Limiting & Bot Defense** | Upstash Redis sliding-window limiter + Cloudflare Turnstile | Replaces per-process in-memory IP `hits` map with shared distributed quotas per `user.id` and IP. |

---

## 3. Proposed PostgreSQL Schema & Row-Level Security

Every user-owned table uses a `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE` column and strict RLS policies:

```sql
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON table_name
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

### Core Tables Mapped to NOVARA 2.0 Store Entities

1. **`learner_profiles`**: `user_id` (PK), `display_name`, `active_language`, `daily_goal_xp`, `total_xp` (server-managed), `current_streak`, `longest_streak`, `total_study_seconds`, `save_tutor_history`, `track_analytics`, `updated_at`.
2. **`language_progress`**: `(user_id, language_code)` (PK), `level`, `xp`, `completed_lesson_ids` (`text[]`), `weak_grammar_json` (`jsonb`), `updated_at`.
3. **`srs_cards`**: `(user_id, language_code, word_key)` (PK), `interval_days`, `repetitions`, `ease_factor`, `last_quality`, `next_review_at`, `is_favourite`, `updated_at`.
4. **`personal_dictionary`**: `id` (UUID PK), `user_id` (indexed), `language_code`, `term`, `reading`, `meaning`, `example`, `notes`, `is_favourite`, `review_count`, `last_reviewed_at`, `created_at`.
5. **`practice_attempts`**: `id` (UUID PK), `user_id`, `kind` (`'quiz' | 'grammar' | 'speaking' | 'listening'`), `language_code`, `item_id`, `score_pct`, `metadata_json`, `created_at`.
6. **`daily_challenge_claims`**: `(user_id, challenge_date, category)` (UNIQUE PK), `xp_awarded`, `completed_at` — guarantees idempotent XP awards across refreshes and devices.
7. **`study_plans`**: `user_id` (PK), `daily_minutes`, `active_days` (`smallint[]`), `focus_areas` (`text[]`), `custom_sessions_json` (`jsonb`), `updated_at`.
8. **`ai_conversations`**: `id` (UUID PK), `user_id`, `mode` (`'tutor' | 'conversation'`), `language_code`, `scenario_id`, `messages_json` (`jsonb`), `updated_at` — omitted when `save_tutor_history = false`.

---

## 4. Security Controls Required Before Enabling DB Persistence

1. **Server-Authoritative XP & Challenge Validation**: Clients submit signed practice/challenge payloads; the server verifies unique `daily_challenge_claims` primary keys and caps XP per event rather than trusting client-supplied `xp` deltas.
2. **Idempotent Local-to-Cloud Sync Endpoint (`POST /api/sync/migrate`)**: Reads legacy `"novara-state"` (`schemaVersion: 2`), validates arrays with strict length/byte limits (`<= 16 KB` per batch or chunked pagination), and merges once per account using server timestamps.
3. **CSRF & Origin Verification**: Enforce `Origin` / `Referer` verification paired with `SameSite=Lax` cookies (or `Authorization: Bearer` tokens never persisted in mutable XSS-exposed storage when cookie auth is chosen).
4. **Data Deletion & Export (`DELETE /api/account/data`, `GET /api/account/export`)**: Connect Settings privacy controls (`Clear AI History`, `Clear Analytics`, `Reset Account`) directly to transactional SQL deletes and GDPR-style JSON exports.
5. **Credential Hygiene**: Keep `CLOUDFLARE_API_TOKEN`, database `DATABASE_URL`, and service-role keys strictly out of `VITE_*` variables and `.env` commits; rotate credentials immediately if any `.env` file is shared outside local development.
