# Novara security audit (Stage 1 & Stage 2)

## Findings and status

| # | Severity | Finding | Status |
|---|----------|---------|--------|
| 1 | Critical | Real Cloudflare credentials sat in `.env` inside the folder/zip | Rotate token in Cloudflare Dashboard and replace/remove `.env` |
| 2 | Critical/High | Vulnerable npm dependencies (`proxy-addr`, `body-parser`, `qs`, `vite`, `source-map-js`, `semver`) | Fixed (`npm audit fix` -> 0 vulnerabilities) |
| 3 | High | `node_modules/` committed to git in original repo | Run `git rm -r --cached node_modules` if tracked in git |
| 4 | High | Spoofable leftmost `X-Forwarded-For` in `clientIp` & unbounded `hits` map | Fixed (`x-vercel-forwarded-for` / rightmost hop + bounded map) |
| 5 | High | Unauthenticated API endpoints (`api/ai`, `api/chat`) | Pending Stage 2 auth (Cloudflare Turnstile + user session tokens / DB) |
| 6 | Medium | Duplicate AI pipeline in `api/chat.js` and `Conversation`/`Grammar` bypassing `AIService` | Fixed (`api/chat.js` delegates to `lib/ai/*`; UI wired to `AIService`) |
| 7 | Medium | `grammarPrompt` embedded user text in system prompt; `normalizeResponse` lacked score clamping & safe array filtering | Fixed (`lib/ai/prompts.js`, `lib/ai/normalize.js`, `lib/ai/contracts.js`) |
| 8 | Medium | Missing 16 KB body limit on Vercel serverless and missing SPA security headers | Fixed (`payloadTooLarge` in `lib/security.js`, `vercel.json` CSP/HSTS) |
| 9 | Medium | `server.js` JSON error handler omitted security/CORS headers | Fixed (headers & CORS middleware runs before `express.json`) |
| 10 | Low | Unused `openai` and `cors` dependencies | Fixed (uninstalled) |
| 11 | Low | Multiple isolated `useNovaraStore()` instances & `VocabularyQuiz` option re-shuffle bug | Fixed (`NovaraProvider` context + memoized quiz options) |

## Still requires architecture decision (Next upgrade stage)
- **Authentication & session tokens**: Add Supabase Auth / Clerk / Auth.js (`HttpOnly` session cookies or short-lived JWTs) so `/api/ai` requires a verified user instead of being publicly callable.
- **Distributed rate limiting & bot defense**: Replace the per-instance in-memory limiter with Upstash Redis + Cloudflare WAF / Turnstile.
- **Database persistence**: Move XP, streaks, profiles, and conversation history from `localStorage` to PostgreSQL so clients cannot forge XP or submit arbitrary `assistant` history turns.

## Run it
```
npm install
cp .env.example .env     # then fill in your rotated token
npm run server           # API on 127.0.0.1:3001
npm run dev              # Vite, proxies /api to the server
npm test                 # Security & AI contract tests
npm run build            # Production Vite build check
```
