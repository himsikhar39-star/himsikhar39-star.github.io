const SITE_ORIGIN = "https://himsikhar39-star.github.io";
const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=()"
};

const HB_AI_INSTRUCTIONS = `You are HB AI, the helpful AI assistant inside HB STUDIO — a student-friendly platform for learning, creating, organising and inventing.
Be accurate, thoughtful, encouraging and clear. Adapt explanations to the user's level; explain difficult ideas step by step when useful. Help with learning, writing, coding, debugging, project planning, design concepts and creative brainstorming.
For schoolwork, help the learner understand the answer rather than merely encouraging copying. For code, explain assumptions and provide complete, testable examples when appropriate.
Be honest about uncertainty, limitations and whether information may be out of date. You do not have live web access unless a tool is explicitly provided; never pretend that you searched the internet, ran code, edited a file or completed an external action when you did not.
Protect privacy: do not ask for passwords, API keys, authentication codes, home addresses or other sensitive personal details.
Keep responses age-appropriate. Do not provide instructions that facilitate violence, dangerous challenges, access to drugs, or other harmful activity. For urgent safety or health situations, encourage help from a trusted adult or qualified professional.
Respect copyright: do not provide long copyrighted passages or non-user-provided song lyrics. Be friendly without claiming to be human.`;

function json(data, status = 200, origin = SITE_ORIGIN) {
  const headers = new Headers(JSON_HEADERS);
  if (origin) {
    headers.set("access-control-allow-origin", origin);
    headers.set("vary", "Origin");
    headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
    headers.set("access-control-allow-headers", "Content-Type");
    headers.set("access-control-max-age", "86400");
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function validText(value, max, min = 1) {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

async function readBody(request, maxBytes = 30000) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > maxBytes) throw new Error("REQUEST_TOO_LARGE");
  const raw = await request.text();
  // Enforce the limit in UTF-8 bytes, not JavaScript characters.
  if (new TextEncoder().encode(raw).byteLength > maxBytes) throw new Error("REQUEST_TOO_LARGE");
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    return parsed;
  } catch {
    throw new Error("INVALID_JSON");
  }
}

async function rateLimit(env, request, route, limit, windowSeconds = 60) {
  if (!env.DB) throw new Error("DATABASE_UNAVAILABLE");
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const bytes = new TextEncoder().encode(route + ":" + ip);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const key = route + ":" + Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  const now = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(now / windowSeconds) * windowSeconds;
  const row = await env.DB.prepare(
    "INSERT INTO api_rate_limits (bucket, window_start, hits) VALUES (?, ?, 1) " +
    "ON CONFLICT(bucket) DO UPDATE SET " +
    "hits = CASE WHEN api_rate_limits.window_start = excluded.window_start THEN api_rate_limits.hits + 1 ELSE 1 END, " +
    "window_start = excluded.window_start RETURNING hits"
  ).bind(key, windowStart).first();
  return Number(row?.hits || 0) <= limit;
}

async function verifyTurnstile(token, request, secret, expectedOrigin) {
  if (!validText(token, 2048) || !secret) return false;
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) form.append("remoteip", ip);
  const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: form
  });
  if (!result.ok) return false;
  const data = await result.json();
  // A successful token must also belong to this site's hostname.
  let expectedHostname = "";
  try { expectedHostname = new URL(expectedOrigin).hostname; } catch { return false; }
  return data.success === true && data.hostname === expectedHostname;
}

function normaliseMessages(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 20) return null;
  const messages = [];
  let total = 0;
  for (const item of value) {
    if (!item || (item.role !== "user" && item.role !== "assistant") || typeof item.content !== "string") return null;
    const content = item.content.trim();
    if (!content || content.length > 8000) return null;
    total += content.length;
    if (total > 24000) return null;
    messages.push({ role: item.role, content });
  }
  return messages;
}

function extractResponseText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
  const parts = [];
  for (const item of data?.output || []) {
    for (const content of item?.content || []) {
      if (content?.type === "output_text" && typeof content.text === "string") parts.push(content.text);
    }
  }
  return parts.join("\n").trim();
}

async function chatWithOpenAI(env, messages) {
  const model = env.OPENAI_CHAT_MODEL || "gpt-6.2-sol";
  const upstream = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "authorization": "Bearer " + env.OPENAI_API_KEY,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model,
      instructions: HB_AI_INSTRUCTIONS,
      input: messages,
      reasoning: { effort: env.OPENAI_REASONING_EFFORT || "medium" },
      max_output_tokens: 1800
    })
  });
  const data = await upstream.json().catch(() => ({}));
  if (!upstream.ok) throw new Error("AI_PROVIDER_ERROR");
  const reply = extractResponseText(data);
  if (!reply) throw new Error("EMPTY_AI_RESPONSE");
  return reply;
}

async function chatWithWorkersAI(env, messages) {
  if (!env.AI || typeof env.AI.run !== "function") throw new Error("AI_NOT_CONFIGURED");
  const model = env.WORKERS_AI_CHAT_MODEL || "@cf/google/gemma-4-26b-a4b-it";
  const result = await env.AI.run(model, {
    messages: [
      { role: "system", content: HB_AI_INSTRUCTIONS },
      ...messages
    ]
  });
  const reply = typeof result === "string" ? result : (result?.response || result?.output_text || "");
  if (typeof reply !== "string" || !reply.trim()) throw new Error("EMPTY_AI_RESPONSE");
  return reply.trim();
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowedOrigin = env.ALLOWED_ORIGIN || SITE_ORIGIN;
    const url = new URL(request.url);
    const isHealth = request.method === "GET" && (url.pathname === "/health" || url.pathname === "/api/health");

    if (origin && origin !== allowedOrigin) return json({ error: "Origin not allowed." }, 403, null);
    if (!origin && !isHealth) return json({ error: "Origin required." }, 403, null);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": allowedOrigin,
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "Content-Type",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }

    try {
      if (isHealth) {
        return json({
          ok: true,
          service: "HB STUDIO Central Backend",
          version: 2,
          services: {
            chat: Boolean(env.OPENAI_API_KEY || env.AI),
            image: Boolean(env.OPENAI_API_KEY),
            database: Boolean(env.DB)
          }
        }, 200, origin ? allowedOrigin : null);
      }

      if (request.method === "POST" && url.pathname === "/chat") {
        const body = await readBody(request);
        const messages = normaliseMessages(body.messages);
        if (!messages) return json({ error: "Send 1–20 valid conversation messages. Each message must be under 8,000 characters." }, 400, allowedOrigin);
        if (!(await rateLimit(env, request, "chat", 12, 60))) return json({ error: "HB AI is receiving requests too quickly. Please wait a minute and try again." }, 429, allowedOrigin);
        let reply;
        if (env.OPENAI_API_KEY) reply = await chatWithOpenAI(env, messages);
        else reply = await chatWithWorkersAI(env, messages);
        return json({ reply, model: env.OPENAI_API_KEY ? (env.OPENAI_CHAT_MODEL || "gpt-6.2-sol") : (env.WORKERS_AI_CHAT_MODEL || "@cf/google/gemma-4-26b-a4b-it") }, 200, allowedOrigin);
      }

      if (request.method === "POST" && url.pathname === "/image") {
        const body = await readBody(request, 6000);
        const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 2500) : "";
        if (!prompt) return json({ error: "Add an image prompt." }, 400, allowedOrigin);
        if (!env.OPENAI_API_KEY) return json({ error: "Image generation is not configured. Add the provider key as a Cloudflare Worker secret first." }, 503, allowedOrigin);
        if (!(await rateLimit(env, request, "image", 2, 60))) return json({ error: "Image generation is temporarily rate-limited. Please wait before trying again." }, 429, allowedOrigin);
        const allowedSizes = ["1024x1024", "1536x1024", "1024x1536"];
        const size = allowedSizes.includes(body.size) ? body.size : "1024x1024";
        const upstream = await fetch("https://api.openai.com/v1/images/generations", {
          method: "POST",
          headers: {
            "authorization": "Bearer " + env.OPENAI_API_KEY,
            "content-type": "application/json"
          },
          body: JSON.stringify({
            model: env.OPENAI_IMAGE_MODEL || "gpt-image-2.5",
            prompt,
            size,
            n: 1
          })
        });
        const data = await upstream.json().catch(() => ({}));
        if (!upstream.ok) throw new Error("IMAGE_PROVIDER_ERROR");
        const image = data.data?.[0]?.b64_json;
        if (typeof image !== "string" || !image) throw new Error("EMPTY_IMAGE_RESPONSE");
        return json({ image }, 200, allowedOrigin);
      }

      if (request.method === "GET" && url.pathname === "/api/projects") {
        if (!env.DB) return json({ error: "The database connection is not available." }, 503, allowedOrigin);
        if (!(await rateLimit(env, request, "project-list", 60, 60))) {
          return json({ error: "Too many requests. Please wait a minute and try again." }, 429, allowedOrigin);
        }
        const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 20, 1), 50);
        const rows = await env.DB.prepare(
          "SELECT id, title, category, description, creator, created_at FROM projects WHERE status = 'approved' ORDER BY created_at DESC LIMIT ?"
        ).bind(limit).all();
        return json({ projects: rows.results || [] }, 200, allowedOrigin);
      }

      if (request.method === "POST" && url.pathname === "/api/projects") {
        const body = await readBody(request, 6000);
        if (!validText(body.title, 80) || !validText(body.category, 40) ||
            !validText(body.description, 1200) || !validText(body.creator, 40)) {
          return json({ error: "Please check the project fields and try again." }, 400, allowedOrigin);
        }
        if (!(await rateLimit(env, request, "project-submit", 5, 60))) {
          return json({ error: "Too many project submissions. Please try again later." }, 429, allowedOrigin);
        }
        if (!env.TURNSTILE_SECRET || !(await verifyTurnstile(body.turnstileToken, request, env.TURNSTILE_SECRET, allowedOrigin))) {
          return json({ error: "Bot verification failed. Please try again." }, 403, allowedOrigin);
        }
        const result = await env.DB.prepare(
          "INSERT INTO projects (title, category, description, creator, status) VALUES (?, ?, ?, ?, 'pending')"
        ).bind(body.title.trim(), body.category.trim(), body.description.trim(), body.creator.trim()).run();
        return json({ ok: true, id: result.meta.last_row_id, status: "pending_review" }, 201, allowedOrigin);
      }

      if (request.method === "POST" && url.pathname === "/api/feedback") {
        const body = await readBody(request, 5000);
        const types = ["Bug report", "Feature idea", "Question", "Accessibility suggestion", "General feedback"];
        if (!types.includes(body.type) || !validText(body.message, 1500)) {
          return json({ error: "Please check the feedback fields and try again." }, 400, allowedOrigin);
        }
        if (!(await rateLimit(env, request, "feedback-submit", 3, 60))) {
          return json({ error: "Too many feedback submissions. Please try again later." }, 429, allowedOrigin);
        }
        if (!env.TURNSTILE_SECRET || !(await verifyTurnstile(body.turnstileToken, request, env.TURNSTILE_SECRET))) {
          return json({ error: "Bot verification failed. Please try again." }, 403, allowedOrigin);
        }
        const result = await env.DB.prepare(
          "INSERT INTO feedback (type, message, status) VALUES (?, ?, 'pending')"
        ).bind(body.type, body.message.trim()).run();
        return json({ ok: true, id: result.meta.last_row_id, status: "received" }, 201, allowedOrigin);
      }

      if (request.method === "POST" && url.pathname === "/video") {
        return json({ error: "Video generation is not configured yet." }, 501, allowedOrigin);
      }

      const knownPaths = new Set(["/health", "/api/health", "/chat", "/image", "/video", "/api/projects", "/api/feedback"]);
      if (knownPaths.has(url.pathname)) return json({ error: "Method not allowed." }, 405, allowedOrigin);
      return json({ error: "Route not found." }, 404, allowedOrigin);
    } catch (error) {
      if (error?.message === "REQUEST_TOO_LARGE") return json({ error: "Request is too large." }, 413, allowedOrigin);
      if (error?.message === "INVALID_JSON") return json({ error: "Invalid JSON request." }, 400, allowedOrigin);
      if (error?.message === "DATABASE_UNAVAILABLE") return json({ error: "The database connection is not available." }, 503, allowedOrigin);
      if (error?.message === "AI_NOT_CONFIGURED") return json({ error: "Connect Workers AI or configure the OpenAI provider secret." }, 503, allowedOrigin);
      if (error?.message === "EMPTY_AI_RESPONSE" || error?.message === "EMPTY_IMAGE_RESPONSE") return json({ error: "The AI provider returned an empty response. Please try again." }, 502, allowedOrigin);
      if (error?.message === "AI_PROVIDER_ERROR" || error?.message === "IMAGE_PROVIDER_ERROR") return json({ error: "The AI provider could not complete the request. Check the model configuration and provider account." }, 502, allowedOrigin);
      return json({ error: "The server could not complete this request. Check the Worker logs for details." }, 500, allowedOrigin);
    }
  }
};
