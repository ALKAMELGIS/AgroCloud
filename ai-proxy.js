/**
 * AI server route for Elite Agro Cloud (on the site's own Hostinger server, /api/ai).
 *
 * The chat answers with AgroCloud AI built into the page (no paid model, no key, no credit). This route
 * only matters when the company runs its own model server: an OpenAI-compatible endpoint such as Ollama,
 * vLLM or LM Studio on its own machine. Then that model can drive the same page tools.
 *
 *   GET  /ai/providers   -> [{ id: 'agrocloud', label, model }] when a model server is set up, else []  (no secrets)
 *   POST /ai/messages    -> one model turn, Anthropic Messages shape in and out (converted to OpenAI shape here).
 *
 * Settings are environment variables only: LOCAL_AI_URL (e.g. http://10.0.0.5:11434/v1), LOCAL_AI_KEY if needed,
 * LOCAL_AI_MODEL, ALLOWED_ORIGINS, PER_MINUTE. No third-party paid AI service is called.
 */
const MAX_BODY = 400 * 1024;
const MAX_TOKENS = 2000;
const hits = new Map(); // ip -> [timestamps] (per Worker instance: a first line of defence, not a quota)

export function allowedOrigin(request, env) {
  const list = String(env.ALLOWED_ORIGINS || 'https://www.eliteagrocloud.com,https://eliteagrocloud.com,https://alkamelgis.github.io').split(',').map((s) => s.trim()).filter(Boolean);
  const origin = request.headers.get('Origin') || '';
  return list.includes(origin) ? origin : null;
}

export function limited(ip, env, now = Date.now()) {
  const per = Number(env.PER_MINUTE) || 20;
  const list = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (list.length >= per) { hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

export function providers(env) {
  return env.LOCAL_AI_URL ? [{ id: 'agrocloud', label: 'AgroCloud AI', model: env.LOCAL_AI_MODEL || 'local' }] : [];
}

/** The request as sent on, with sizes capped. Throws a message for a bad request. */
export function clean(body) {
  if (!body || !Array.isArray(body.messages) || !body.messages.length) throw new Error('messages are needed');
  if (body.messages.length > 60) throw new Error('too many messages');
  const tools = Array.isArray(body.tools) ? body.tools.slice(0, 24).map((t) => ({ name: String(t.name).slice(0, 64), description: String(t.description || '').slice(0, 1500), input_schema: t.input_schema || { type: 'object', properties: {} } })) : [];
  return {
    provider: 'agrocloud',
    system: typeof body.system === 'string' ? body.system.slice(0, 20000) : undefined,
    messages: body.messages,
    tools,
    max_tokens: Math.min(Number(body.max_tokens) || 1500, MAX_TOKENS),
  };
}

/** Anthropic-shaped messages -> OpenAI chat messages (for the company's OpenAI-compatible model server). */
export function toOpenAI(req) {
  const out = req.system ? [{ role: 'system', content: req.system }] : [];
  req.messages.forEach((m) => {
    if (typeof m.content === 'string') { out.push({ role: m.role, content: m.content }); return; }
    const blocks = Array.isArray(m.content) ? m.content : [];
    const text = blocks.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    if (m.role === 'assistant') {
      const calls = blocks.filter((b) => b.type === 'tool_use').map((b) => ({ id: b.id, type: 'function', function: { name: b.name, arguments: JSON.stringify(b.input || {}) } }));
      out.push({ role: 'assistant', content: text || null, ...(calls.length ? { tool_calls: calls } : {}) });
    } else {
      blocks.filter((b) => b.type === 'tool_result').forEach((b) => out.push({ role: 'tool', tool_call_id: b.tool_use_id, content: typeof b.content === 'string' ? b.content : JSON.stringify(b.content) }));
      if (text) out.push({ role: 'user', content: text });
    }
  });
  return out;
}

/** OpenAI chat completion -> Anthropic-shaped content blocks. */
export function fromOpenAI(j) {
  const msg = j?.choices?.[0]?.message || {};
  const content = [];
  // Text may come as a string or as parts [{ type: 'text', text }] depending on the server.
  const text = typeof msg.content === 'string' ? msg.content
    : Array.isArray(msg.content) ? msg.content.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('') : '';
  if (text) content.push({ type: 'text', text });
  (msg.tool_calls || []).forEach((c) => {
    let input = {};
    try { input = JSON.parse(c.function?.arguments || '{}'); } catch { input = {}; }
    content.push({ type: 'tool_use', id: c.id, name: c.function?.name, input });
  });
  const out = { content, stop_reason: (msg.tool_calls || []).length ? 'tool_use' : (j?.choices?.[0]?.finish_reason === 'length' ? 'max_tokens' : 'end_turn'), model: j?.model };
  // Nothing usable came back: say why (shape only, no content or keys), so it can be fixed.
  if (!content.length) out.empty = { finish: j?.choices?.[0]?.finish_reason || null, keys: Object.keys(msg), contentType: Array.isArray(msg.content) ? 'array' : typeof msg.content, choices: (j?.choices || []).length, error: j?.error?.message || null };
  return out;
}

/** One turn on the company's OpenAI-compatible model server. */
async function local(req, env) {
  const r = await fetch(`${String(env.LOCAL_AI_URL).replace(/\/+$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(env.LOCAL_AI_KEY ? { authorization: `Bearer ${env.LOCAL_AI_KEY}` } : {}) },
    body: JSON.stringify({
      model: env.LOCAL_AI_MODEL || 'local', max_tokens: req.max_tokens, messages: toOpenAI(req),
      ...(req.tools.length ? { tools: req.tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.input_schema } })) } : {}),
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j?.error?.message || `AgroCloud AI server answered ${r.status}`), { status: r.status === 429 ? 429 : 502 });
  return fromOpenAI(j);
}

const cors = (origin) => ({ 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type' });
const json = (data, status, origin) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...cors(origin) } });

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);
    if (!origin) return new Response('Not allowed', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(origin), 'Access-Control-Max-Age': '86400' } });
    const path = new URL(request.url).pathname;
    if (request.method === 'GET' && path === '/ai/providers') return json({ providers: providers(env) }, 200, origin);
    if (request.method !== 'POST' || path !== '/ai/messages') return json({ error: 'Not found' }, 404, origin);
    if (limited(request.headers.get('CF-Connecting-IP') || 'anon', env)) return json({ error: 'Too many questions in a minute. Please wait a little.' }, 429, origin);
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json({ error: 'The request is too large' }, 413, origin);
    let req;
    try { req = clean(JSON.parse(raw)); } catch (e) { return json({ error: e.message || 'Bad request' }, 400, origin); }
    if (!providers(env).length) return json({ error: 'No AgroCloud AI model server is set up (the chat answers with AgroCloud AI built in)' }, 503, origin);
    try {
      return json(await local(req, env), 200, origin);
    } catch (e) {
      return json({ error: e.message || 'The model did not answer' }, e.status || 502, origin);
    }
  },
};
