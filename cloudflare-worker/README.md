# HB STUDIO Cloudflare Backend Starter

This folder contains a starter API. It is not deployed yet, and the GitHub Pages frontend does not use it until the Worker URL and Turnstile site key are configured.

## Included
- Cloudflare Worker API and D1 schema
- GET /api/health
- GET /api/projects (approved projects only)
- POST /api/projects (submissions remain pending moderation)
- POST /api/feedback (submissions remain pending review)
- Exact-origin checks, input limits, prepared SQL, Turnstile verification, and generic server errors

## Setup
Ask a parent or guardian to help with Cloudflare account and deployment choices. Never put passwords, API tokens, or Turnstile secret keys in GitHub or chat.

1. Create a Cloudflare Worker named hb-studio-api.
2. Create a D1 database named hb-studio-database.
3. Add a D1 binding named DB to the Worker and select that database.
4. Apply schema.sql to the database using the D1 Console or Wrangler.
5. Copy wrangler.toml.example to wrangler.toml locally and replace the database ID. Do not commit credentials.
6. Set Worker variable ALLOWED_ORIGIN to https://himsikhar39-star.github.io.
7. Create a Turnstile widget for hostname himsikhar39-star.github.io.
8. Add the Turnstile secret key as a Worker secret named TURNSTILE_SECRET. The site key is public and belongs in the frontend.
9. Deploy the Worker and test GET /api/health.

## API request examples

POST /api/projects JSON:
{"title":"My project","category":"Design","description":"A short project description.","creator":"Creator nickname","turnstileToken":"TOKEN_FROM_TURNSTILE"}

POST /api/feedback JSON:
{"type":"Feature idea","message":"A useful suggestion.","turnstileToken":"TOKEN_FROM_TURNSTILE"}

GET /api/projects?limit=20 returns approved projects only. The limit is capped at 50.

## Security limitations
- There is intentionally no public admin/moderation endpoint. A separate authenticated administrator workflow is required to approve submissions.
- Turnstile is bot protection, not user authentication.
- CORS and Origin checks are not authentication; non-browser clients can forge Origin headers.
- Configure Cloudflare rate limiting/WAF rules before opening submissions widely.
- Render submitted text with textContent, never innerHTML.
- No user accounts, passwords, private project storage, file uploads, or live collaboration are included yet.
- This code has not been deployed or browser-tested. Cloudflare resources and frontend integration remain to be configured.
- Free-tier limits and pricing may change.
