const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-frame-options": "DENY" };
function response(data, status, origin) {
  const headers = new Headers(JSON_HEADERS);
  if (origin) { headers.set("access-control-allow-origin", origin); headers.set("vary", "Origin"); headers.set("access-control-allow-methods", "GET, POST, OPTIONS"); headers.set("access-control-allow-headers", "Content-Type"); headers.set("access-control-max-age", "86400"); }
  return new Response(JSON.stringify(data), { status, headers });
}
function validText(value, max, min = 1) { return typeof value === "string" && value.trim().length >= min && value.trim().length <= max; }
async function readBody(request) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 12000) throw new Error("Request is too large.");
  const raw = await request.text();
  if (raw.length > 12000) throw new Error("Request is too large.");
  try { return JSON.parse(raw); } catch { throw new Error("Invalid JSON."); }
}
async function verifyTurnstile(token, request, secret) {
  if (!validText(token, 2048)) return false;
  const form = new FormData(); form.append("secret", secret); form.append("response", token);
  const ip = request.headers.get("CF-Connecting-IP"); if (ip) form.append("remoteip", ip);
  const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  if (!result.ok) return false; const data = await result.json(); return data.success === true;
}
export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN;
    if (!allowedOrigin || request.headers.get("Origin") !== allowedOrigin) return response({ error: "Origin not allowed." }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "access-control-allow-origin": allowedOrigin, "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "Content-Type", "access-control-max-age": "86400", "vary": "Origin" } });
    const url = new URL(request.url);
    try {
      if (request.method === "GET" && url.pathname === "/api/health") return response({ ok: true, service: "HB STUDIO API", version: 1 }, 200, allowedOrigin);
      if (request.method === "GET" && url.pathname === "/api/projects") {
        const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 20, 1), 50);
        const rows = await env.DB.prepare("SELECT id, title, category, description, creator, created_at FROM projects WHERE status = 'approved' ORDER BY created_at DESC LIMIT ?").bind(limit).all();
        return response({ projects: rows.results || [] }, 200, allowedOrigin);
      }
      if (request.method === "POST" && url.pathname === "/api/projects") {
        const body = await readBody(request);
        if (!validText(body.title, 80) || !validText(body.category, 40) || !validText(body.description, 1200) || !validText(body.creator, 40) || !validText(body.turnstileToken, 2048)) return response({ error: "Please check the project fields and try again." }, 400, allowedOrigin);
        if (!env.TURNSTILE_SECRET || !(await verifyTurnstile(body.turnstileToken, request, env.TURNSTILE_SECRET))) return response({ error: "Bot verification failed. Please try again." }, 403, allowedOrigin);
        const result = await env.DB.prepare("INSERT INTO projects (title, category, description, creator, status) VALUES (?, ?, ?, ?, 'pending')").bind(body.title.trim(), body.category.trim(), body.description.trim(), body.creator.trim()).run();
        return response({ ok: true, id: result.meta.last_row_id, status: "pending_review" }, 201, allowedOrigin);
      }
      if (request.method === "POST" && url.pathname === "/api/feedback") {
        const body = await readBody(request);
        const types = ["Bug report", "Feature idea", "Question", "Accessibility suggestion", "General feedback"];
        if (!types.includes(body.type) || !validText(body.message, 1500) || !validText(body.turnstileToken, 2048)) return response({ error: "Please check the feedback fields and try again." }, 400, allowedOrigin);
        if (!env.TURNSTILE_SECRET || !(await verifyTurnstile(body.turnstileToken, request, env.TURNSTILE_SECRET))) return response({ error: "Bot verification failed. Please try again." }, 403, allowedOrigin);
        const result = await env.DB.prepare("INSERT INTO feedback (type, message, status) VALUES (?, ?, 'pending')").bind(body.type, body.message.trim()).run();
        return response({ ok: true, id: result.meta.last_row_id, status: "received" }, 201, allowedOrigin);
      }
      return response({ error: "Not found." }, 404, allowedOrigin);
    } catch (error) {
      const tooLarge = error instanceof Error && error.message === "Request is too large.";
      return response({ error: tooLarge ? error.message : "The server could not complete this request." }, tooLarge ? 413 : 400, allowedOrigin);
    }
  }
}