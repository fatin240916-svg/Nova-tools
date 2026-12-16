import crypto from 'node:crypto';

const secret = () => process.env.AUTH_SECRET || 'ganti-secret-ini-di-vercel';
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
export function authUser(req) {
  const h = req.headers.authorization || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : (req.query && req.query.t) || '';
  return verify(t);
}

export function guard(req, res) {
  const u = authUser(req);
  if (!u) { res.status(401).json({ error: 'Belum login atau sesi habis.' }); return null; }
  return u;
}
