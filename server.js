/**
 * Elite Agro Cloud on Hostinger (hPanel → Websites → eliteagrocloud.com, a Node.js web app built from
 * ALKAMELGIS/AgroCloud). It serves the built site and answers the chat's model turns at /api/ai/*.
 * The chat answers with AgroCloud AI built into the page; an optional company model server is set by
 * Hostinger environment variables only (LOCAL_AI_URL, LOCAL_AI_MODEL, LOCAL_AI_KEY);
 * nothing secret is in this file or in the site.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import proxy from './ai-proxy.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.geojson': 'application/geo+json', '.txt': 'text/plain; charset=utf-8', '.map': 'application/json',
};
const HIDDEN = new Set(['server.js', 'ai-proxy.js', 'package.json', 'package-lock.json']);
const ORIGINS = 'https://www.eliteagrocloud.com,https://eliteagrocloud.com,https://alkamelgis.github.io';

function sendFile(res, file, status = 200) {
  const ext = path.extname(file).toLowerCase();
  const cache = /\/static\//.test(file) ? 'public, max-age=31536000, immutable' : 'no-cache';
  res.writeHead(status, { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': cache, 'x-content-type-options': 'nosniff' });
  fs.createReadStream(file).pipe(res);
}

async function ai(req, res, url) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const headers = new Headers();
  Object.entries(req.headers).forEach(([k, v]) => { if (v != null) headers.set(k, Array.isArray(v) ? v.join(', ') : String(v)); });
  // The page on this same site sends no Origin on GET: treat it as this site.
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  const self = `https://${host}`;
  if (!headers.get('origin')) headers.set('origin', self);
  headers.set('CF-Connecting-IP', String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'anon').split(',')[0].trim());
  const env = { ...process.env, ALLOWED_ORIGINS: [process.env.ALLOWED_ORIGINS || ORIGINS, self, `http://${host}`].join(',') };
  const request = new Request(`http://localhost${url.pathname.replace(/^\/api/, '')}`, {
    method: req.method, headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const out = await proxy.fetch(request, env);
  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(Buffer.from(await out.arrayBuffer()));
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/health') { res.writeHead(200, { 'content-type': 'text/plain' }); res.end('ok'); return; }
    if (url.pathname.startsWith('/api/ai/')) { await ai(req, res, url); return; }
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const parts = rel.split('/');
    if (parts.some((p) => p.startsWith('.') || p === '..') || HIDDEN.has(rel)) { res.writeHead(404); res.end('Not found'); return; }
    const file = path.join(ROOT, rel || 'index.html');
    if (file.startsWith(ROOT) && fs.existsSync(file) && fs.statSync(file).isFile()) { sendFile(res, file); return; }
    sendFile(res, path.join(ROOT, 'index.html')); // the app routes with #/…; anything else gets the app
  } catch (e) {
    res.writeHead(500, { 'content-type': 'text/plain' }); res.end('Server error');
  }
}).listen(PORT, () => console.log(`Elite Agro Cloud on :${PORT}`));
