# HB STUDIO Central Backend

Canonical Worker source: `index.js` in this folder. Use the existing Worker named `fragrant-haze-901bhb-studio-ai`; do not create a duplicate Worker.

## Included routes

- `GET /health` and `GET /api/health`
- `POST /chat`: OpenAI Responses API when `OPENAI_API_KEY` exists; otherwise uses the Workers AI binding `AI`
- `POST /image`: image generation through the configured OpenAI image model
- `POST /video`: explicit not-configured response
- `GET /api/projects`: list approved community projects from D1
- `POST /api/projects`: submit a project for moderation; Turnstile required
- `POST /api/feedback`: submit feedback; Turnstile required

## Security controls

- Exact-origin CORS checks
- JSON request validation and UTF-8 request byte limits
- D1-backed per-route request throttling using a one-way hash of the connecting IP
- Turnstile token verification, including hostname validation
- Prepared SQL statements and bounded query results
- Generic provider/server error messages and security headers
- Method validation for known API routes

These controls reduce abuse but do not replace user authentication. Turnstile is bot protection, not login.

## Existing D1 schema

Apply `schema.sql` to the existing D1 database. It creates `projects`, `feedback`, and `api_rate_limits` if they do not already exist. It does not modify Cloudflare's `_cf_KV` table.

## Bindings and variables

- D1 binding: `DB` → `hb-studio-database`
- Workers AI binding: `AI`
- Plain-text variable: `ALLOWED_ORIGIN=https://himsikhar39-star.github.io`
- Optional model variables: `OPENAI_CHAT_MODEL`, `OPENAI_REASONING_EFFORT`, `OPENAI_IMAGE_MODEL`, `WORKERS_AI_CHAT_MODEL`
- Private Worker Secrets: `OPENAI_API_KEY` (only if approved/configured) and `TURNSTILE_SECRET`

See `wrangler.toml.example` for the binding template. Never commit secret values.

## Not yet implemented

- Authenticated user accounts and server-verified user sessions
- Private per-user cloud projects and dashboard data
- Authenticated admin moderation of pending projects/feedback
- Frontend Turnstile widget and submission forms for the public submission routes
- R2 attachments, private file uploads and downloadable cloud packages
- Cross-device Learning Arena and Creator Studio sync
- Real-time collaboration
- Video generation

The current frontend still stores many records locally. Do not describe those features as cloud-synced until authentication, ownership checks, storage and UI integration have been implemented and tested.

## Deployment safety

GitHub commits do not automatically deploy a Worker unless Cloudflare Git integration is configured for the relevant repository and branch. Review changes and test a preview before production deployment. A parent or guardian should supervise provider setup, privacy review and any paid AI usage.
