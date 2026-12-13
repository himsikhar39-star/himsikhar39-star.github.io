# HB AI setup

This repository now includes the HB AI interface and a Cloudflare Worker backend starter.

## What is included
- AI chat through an OpenAI-compatible chat model endpoint (Worker currently uses OpenAI API).
- Text-to-image generation through the image generation endpoint.
- Local browser chat history.
- Text/Markdown/CSV/JSON file text attachment to a chat prompt.
- Video Studio interface placeholder. Video generation is NOT active until a separate video provider is integrated.

## Important: this is not live until configured
GitHub Pages is static hosting. It cannot securely store provider API keys or run the backend. Deploy `cloudflare-worker.js` as a Cloudflare Worker, then enter the deployed Worker URL in HB AI → Settings.

## Deploy the Worker
1. Have a parent/guardian help create or manage the Cloudflare account and review billing/privacy settings.
2. Create a Worker in the Cloudflare dashboard.
3. Paste the contents of `cloudflare-worker.js` into the Worker editor and deploy.
4. In Worker Settings → Variables and Secrets, add a secret named `OPENAI_API_KEY`. Never put this key in GitHub or the website.
5. Optionally add `OPENAI_CHAT_MODEL` and `OPENAI_IMAGE_MODEL` as plain-text variables. Defaults are `gpt-4.1-mini` and `gpt-image-1`.
6. Deploy again if required, open the Worker URL followed by `/health`, and check for `{"ok":true}`.
7. Open HB STUDIO → HB AI → Settings, paste the Worker URL, test, then save.

## Costs and limits
The website interface is free to use, but the AI provider may charge for chat tokens and generated images. Set usage limits/budget alerts in the provider account. Do not promise unlimited free AI. Video generation is not active in this starter.

## Security and privacy
- Never put provider API keys in `app.js`, `hb-ai.js`, HTML, or any public repository file.
- This starter uses permissive CORS for a public demo; before a wider public launch, restrict allowed origins to your exact GitHub Pages origin and add rate limiting, abuse protection, and usage controls.
- Do not collect passwords or sensitive personal information in prompts.
- Review provider age requirements, terms, privacy policies, and parental/guardian consent requirements before enabling public access.
- The Worker currently forwards text prompts and returns generated image data. It does not save conversations on a server.
