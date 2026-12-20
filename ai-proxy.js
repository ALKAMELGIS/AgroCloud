/**
 * AI proxy for the public Elite Agro Cloud site (GitHub Pages has no server): the chat's model keys
 * live here as Worker secrets, never in the page. Only the allowed sites may use it, each visitor has
 * a per-minute limit, and the size of every request is capped.
 *
 *   GET  /ai/providers   -> which models are set up here: [{ id, label, model }]  (no secrets)
 *   POST /ai/messages    -> one model turn, Anthropic Messages shape in and out:
 *        { provider: 'anthropic' | 'agrocloud', system?, messages: [...], tools?: [{ name, description, input_schema }], max_tokens? }
 *        <- { content: [{ type: 'text', text } | { type: 'tool_use', id, name, input }], stop_reason, model }
 *
 * The page runs the tools itself (they read the site's own data) and sends the results back.
 *
 * Keys come only from the environment (Hostinger → environment variables, or Worker secrets):
 *   Claude: ANTHROPIC_API_KEY, or OPENROUTER (an OpenRouter key; Claude through openrouter.ai,
 *           model OPENROUTER_MODEL, default anthropic/claude-sonnet-5.5);
 *   AgroCloud AI (your own OpenAI-compatible model): LOCAL_AI_URL (e.g. https://ai.example.com/v1), LOCAL_AI_KEY if needed.
 * Other settings: ALLOWED_ORIGINS, CLAUDE_MODEL, LOCAL_AI_MODEL, PER_MINUTE.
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

export const openRouterKey = (env) => env.OPENROUTER || env.OPENROUTER_API_KEY || '';

export function providers(env) {
  const out = [];
  if (env.ANTHROPIC_API_KEY) out.push({ id: 'anthropic', label: 'Claude', model: env.CLAUDE_MODEL || 'claude-sonnet-5-5' });
  else if (openRouterKey(env)) out.push({ id: 'anthropic', label: 'Claude', model: env.OPENROUTER_MODEL || 'anthropic/claude-sonnet-5.5' });
  if (env.LOCAL_AI_URL) out.push({ id: 'agrocloud', label: 'AgroCloud AI', model: env.LOCAL_AI_MODEL || 'local' });
  return out;
}

/** The request as sent on, with sizes capped. Throws a message for a bad request. */
export function clean(body) {
  if (!body || !Array.isArray(body.messages) || !body.messages.length) throw new Error('messages are needed');
  if (body.messages.length > 60) throw new Error('too many messages');
  const tools = Array.isArray(body.tools) ? body.tools.slice(0, 24).map((t) => ({ name: String(t.name).slice(0, 64), description: String(t.description || '').slice(0, 1500), input_schema: t.input_schema || { type: 'object', properties: {} } })) : [];
  return {
    provider: body.provider === 'agrocloud' ? 'agrocloud' : 'anthropic',
    system: typeof body.system === 'string' ? body.system.slice(0, 20000) : undefined,
    messages: body.messages,
    tools,
    max_tokens: Math.min(Number(body.max_tokens) || 1500, MAX_TOKENS),
  };
}

async function anthropic(req, env) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: env.CLAUDE_MODEL || 'claude-sonnet-5-5', max_tokens: req.max_tokens, ...(req.system ? { system: req.system } : {}), messages: req.messages, ...(req.tools.length ? { tools: req.tools } : {}) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j?.error?.message || `Claude answered ${r.status}`), { status: r.status === 429 ? 429 : 502 });
  return { content: j.content || [], stop_reason: j.stop_reason, model: j.model };
}

/** Anthropic-shaped messages -> OpenAI chat messages (for AgroCloud AI, an OpenAI-compatible server). */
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
  // Text may come as a string or as parts [{ type: 'text', text }] depending on the provider behind the router.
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

/** One turn on an OpenAI-compatible server: AgroCloud AI, or Claude through OpenRouter. */
async function openaiCompatible(req, { base, key, model, who, extra = {} }) {
  const r = await fetch(`${String(base).replace(/\/+$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify({
      model, max_tokens: req.max_tokens, messages: toOpenAI(req), ...extra,
      ...(req.tools.length ? { tools: req.tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.input_schema } })) } : {}),
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const message = j?.error?.message || `${who} answered ${r.status}`;
    // 402 / "credits": the account cannot pay for this request (kept apart so a cheaper try can follow).
    const noCredit = r.status === 402 || /credit|afford|insufficient|balance/i.test(message);
    throw Object.assign(new Error(message), { status: noCredit ? 402 : r.status === 429 ? 429 : 502, noCredit });
  }
  return fromOpenAI(j);
}
const local = (req, env) => openaiCompatible(req, { base: env.LOCAL_AI_URL, key: env.LOCAL_AI_KEY, model: env.LOCAL_AI_MODEL || 'local', who: 'AgroCloud AI' });
export const FALLBACK_MODEL = 'anthropic/claude-haiku-5.5';
/**
 * Claude through OpenRouter. When the account cannot cover a request ("maximum cost exceeds your
 * available credits"), the same turn is tried once more on a smaller, cheaper model with fewer output
 * tokens (OPENROUTER_FALLBACK_MODEL, default Claude Haiku), so a low balance slows answers down
 * instead of stopping them. Only when that fails too does the page hear "no credit".
 */
async function openRouter(req, env) {
  const base = 'https://openrouter.ai/api/v1';
  const key = openRouterKey(env);
  // Low hidden reasoning, never returned: at the default level it used the whole token allowance before any
  // answer was written (finish "length", empty text) and it costs credit. Some endpoints refuse to switch it
  // off entirely, so it is kept small instead. The chat's agent loop does its own steps.
  const extra = { reasoning: { effort: 'low', exclude: true } };
  try {
    return await openaiCompatible(req, { base, key, model: env.OPENROUTER_MODEL || 'anthropic/claude-sonnet-5.5', who: 'Claude (OpenRouter)', extra });
  } catch (e) {
    if (!e.noCredit) throw e;
    const small = { ...req, max_tokens: Math.min(req.max_tokens, 1000) };
    const out = await openaiCompatible(small, { base, key, model: env.OPENROUTER_FALLBACK_MODEL || FALLBACK_MODEL, who: 'Claude Haiku (OpenRouter)', extra });
    return { ...out, fallback: true };
  }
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
    const set = providers(env).map((p) => p.id);
    if (!set.length) return json({ error: 'No model is set up on the proxy yet' }, 503, origin);
    if (!set.includes(req.provider)) req.provider = set[0];
    try {
      const run = req.provider === 'agrocloud' ? local : env.ANTHROPIC_API_KEY ? anthropic : openRouter;
      return json(await run(req, env), 200, origin);
    } catch (e) {
      return json({ error: e.message || 'The model did not answer', ...(e.noCredit ? { code: 'NO_CREDIT' } : {}) }, e.status || 502, origin);
    }
  },
};
