import crypto from 'node:crypto';

const secret = () => process.env.AUTH_SECRET || 'ganti-secret-ini-di-netlify';
const hmac = (s) => crypto.createHmac('sha256', secret()).update(s).digest('base64url');

export function getUsers() {
  const raw = process.env.USERS || 'admin:admin123';
  const map = {};
  raw.split(',').forEach((p) => {
    const i = p.indexOf(':');
    if (i > 0) map[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1);
  });
  return map;
}

export function safeEqual(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

export function sign(user) {
  const p = Buffer.from(JSON.stringify({ u: user, e: Date.now() + 7 * 864e5 })).toString('base64url');
  return p + '.' + hmac(p);
}

export function verify(token) {
  if (!token || !token.includes('.')) return null;
  const [p, s] = token.split('.');
  if (!safeEqual(s, hmac(p))) return null;
  try {
    const d = JSON.parse(Buffer.from(p, 'base64url').toString());
    return d.e > Date.now() ? d.u : null;
  } catch { return null; }
}

// Token dari header Authorization atau query ?t= (untuk tombol download)
export function authUser(request) {
  const h = request.headers.get('authorization') || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : new URL(request.url).searchParams.get('t') || '';
  return verify(t);
}

export const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

// Mengembalikan nama user, atau Response 401 jika belum login.
export function guard(request) {
  const u = authUser(request);
  return u ? { user: u } : { fail: json({ error: 'Belum login atau sesi habis.' }, 401) };
}
