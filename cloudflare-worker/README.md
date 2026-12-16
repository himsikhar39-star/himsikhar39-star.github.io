# HB STUDIO Central Backend

This Worker source combines the existing HB AI endpoints with the first shared website API routes. It is designed for the existing Worker named `fragrant-haze-901bhb-studio-ai`; do not create another Worker just for this guide.

## What is included

- `GET /health` and `GET /api/health`
- `POST /chat`: OpenAI Responses API when `OPENAI_API_KEY` exists; otherwise uses the existing Workers AI binding `AI`
- `POST /image`: image generation through the configured OpenAI image model
- `POST /video`: explicit not-configured response
- `GET /api/projects`: approved project listings
- `POST /api/projects`: Turnstile-protected project submissions, held for moderation
- `POST /api/feedback`: Turnstile-protected feedback submissions
- D1-backed request throttling for chat, image generation and public submissions
- Exact-origin checks, request size limits, input validation, prepared SQL, generic provider errors and security headers

## Before deploying

Ask a parent or guardian to supervise Cloudflare and any paid AI provider settings. AI inference and image generation may incur charges. Do not enable paid usage or add billing without their approval. Never paste API keys, passwords, tokens or secret values into GitHub or chat.

1. Use the existing Worker `fragrant-haze-901bhb-studio-ai`; do not delete or recreate it.
2. Confirm its existing `DB` binding points to `hb-studio-database` and its `AI` binding is named exactly `AI`.
3. Apply `schema.sql` to the existing D1 database. It uses `CREATE TABLE IF NOT EXISTS` and does not alter Cloudflare's `_cf_KV` table.
4. Set the Worker variable `ALLOWED_ORIGIN` to `https://himsikhar39-star.github.io` (or leave it unset; the same origin is the code default).
5. Keep `OPENAI_API_KEY` as a Worker Secret only if an adult has approved and configured the provider account and its spending controls. If it is absent, chat falls back to the `AI` binding.
6. Optional Worker variables: `OPENAI_CHAT_MODEL` (default `gpt-6.2-sol`), `OPENAI_REASONING_EFFORT` (default `medium`), `OPENAI_IMAGE_MODEL` (default `gpt-image-2.5`), and `WORKERS_AI_CHAT_MODEL` (default `@cf/google/gemma-4-26b-a4b-it`).
7. For project and feedback submissions, configure Turnstile and add its private key as the Worker Secret `TURNSTILE_SECRET`. Do not expose that secret in frontend code.
8. Deploy only after reviewing the Worker diff and confirming the database schema is applied.

## Important limits

- The AI model is configurable, but no model is identical to ChatGPT or guaranteed to have the same capabilities. The model/provider account determines quality, availability and cost.
- The existing frontend still stores its AI conversation history locally on the device. This Worker does not create user accounts or cross-device personal sync.
- There is no admin/moderation route. Project submissions stay pending until a separate authenticated admin workflow is built.
- Turnstile is bot protection, not login/authentication.
- Origin checks and rate limits reduce abuse but are not user authentication. D1-backed IP hashing can also group people who share a network.
- File uploads, R2 object storage, live collaboration, private account data, learning progress sync and dashboard cloud sync are not enabled. Those require additional storage/authentication design and bindings.
- Video generation is not configured.
- The Worker source is committed to GitHub, but GitHub commits do not deploy it to Cloudflare. Deployment and live testing remain separate steps.
- Cloudflare and provider free-tier allowances, models and prices can change.
