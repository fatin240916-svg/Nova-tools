import { Readable } from 'node:stream';
import { guard } from './_auth.js';
import { UA } from './_util.js';

// Hanya host CDN yang diizinkan, supaya endpoint ini bukan proxy terbuka.
const OK = /(^|\.)(tikwm\.com|tiktokcdn\.com|tiktokcdn-us\.com|tiktokv\.com|tiktokv\.us|byteoversea\.com|muscdn\.com|ibytedtos\.com|ibyteimg\.com)$/i;

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  let u;
  try { u = new URL(String(req.query.u || '')); } catch { return res.status(400).end('URL tidak valid'); }
  if (u.protocol !== 'https:' || !OK.test(u.hostname)) return res.status(400).end('Host tidak diizinkan');
  const name = String(req.query.n || 'nova-file').replace(/[^\w.\-]+/g, '_').slice(0, 80);
  try {
    const r = await fetch(u, { headers: { 'user-agent': UA, referer: 'https://www.tikwm.com/' } });
    if (!r.ok || !r.body) return res.status(502).end('Sumber gagal dibuka');
    res.setHeader('content-type', r.headers.get('content-type') || 'application/octet-stream');
    res.setHeader('content-disposition', `attachment; filename="${name}"`);
    Readable.fromWeb(r.body).pipe(res);
  } catch {
    res.status(502).end('Gagal mengunduh');
  }
}
