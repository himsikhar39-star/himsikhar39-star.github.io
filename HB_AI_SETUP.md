# HB AI and Central Backend setup

The canonical backend source is `cloudflare-worker/index.js`. The older root-level `cloudflare-worker.js` is a legacy starter and does not contain the full central API. Do not deploy that older file when setting up the central backend.

## Current features

- `GET /health` and `GET /api/health`: service health check.
- `POST /chat`: OpenAI Responses API using the configured chat model, or Workers AI when the OpenAI secret is absent.
- `POST /image`: OpenAI image generation.
- `GET /api/projects`: list approved community projects from D1.
- `POST /api/projects`: submit a project for moderation; requires Turnstile verification.
- `POST /api/feedback`: submit feedback; requires Turnstile verification.
- D1-backed request throttling and input validation.

## Configure the existing Worker

Use the existing Worker named `fragrant-haze-901bhb-studio-ai`; do not create a duplicate.

1. Open Cloudflare Dashboard → Workers & Pages → the existing Worker → Edit code.
2. Use the complete contents of `cloudflare-worker/index.js` as the Worker source.
3. Confirm the D1 binding is named exactly `DB` and points to `hb-studio-database`.
4. If using Workers AI as the chat fallback, confirm the Workers AI binding is named exactly `AI`.
5. Set the plain-text variable `ALLOWED_ORIGIN` to `https://himsikhar39-star.github.io`.
6. Add `OPENAI_API_KEY` as a Worker Secret only if an adult has reviewed the provider account, age requirements, privacy terms and spending controls. Never put it in GitHub or frontend code.
7. Optional variables: `OPENAI_CHAT_MODEL` (default `gpt-6.2-sol`), `OPENAI_REASONING_EFFORT` (default `medium`), `OPENAI_IMAGE_MODEL` (configured in the Worker), and `WORKERS_AI_CHAT_MODEL` (default `@cf/google/gemma-4-26b-a4b-it`).
8. Project and feedback submissions require the private Worker Secret `TURNSTILE_SECRET`. The corresponding public Turnstile widget and form integration must also be added before enabling those submission flows.
9. Deploy only after reviewing the Worker code and confirming the D1 schema has been applied.

## Connect HB AI in the website

1. Deploy the Worker and open its URL followed by `/health`.
2. Confirm the response reports `ok: true`.
3. In HB STUDIO → HB AI → Settings, enter the Worker URL, test it, then save it.
4. Send a short test message and try an image only after the provider configuration and spending controls have been reviewed.

## Current limitations — do not treat these as completed

- The website's AI conversation history remains in local browser storage.
- Project Vault, Learning Arena progress, Creator Studio drafts and Dashboard activity are not yet backed by authenticated D1 cloud storage.
- Public project listing/submission APIs exist, but the frontend submission UI and Turnstile widget are not yet connected.
- There is no authenticated administrator moderation route.
- Turnstile is bot protection, not user login.
- Private user accounts, cross-device sync, file uploads/R2 storage, real-time collaboration and video generation are not enabled.
- The Worker code in GitHub is not automatically deployed unless Cloudflare Git integration is configured for this repository and branch. A GitHub commit alone does not prove a live deployment.

## Safety and cost

A parent or guardian should supervise account setup and review any paid AI usage. Provider API billing is separate from a ChatGPT subscription. Set appropriate usage limits before enabling public AI access. Never share passwords, API keys, access tokens or secret values in chat or commit them to GitHub.
