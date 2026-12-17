import { getStore } from '@netlify/blobs';
import { getUsers, safeEqual, sign, authUser, hashPassword, json } from '../lib/auth.js';
import { sleep } from '../lib/util.js';

const db = () => getStore({ name: 'users', consistency: 'strong' });

export default async (request) => {
  if (request.method === 'GET') {
    const u = authUser(request);
    return u ? json({ user: u }) : json({ error: 'Sesi habis.' }, 401);
  }
  if (request.method !== 'POST') return json({ error: 'Method tidak didukung.' }, 405);
  if ((process.env.AUTH_SECRET || '').length < 16) return json({ error: 'AUTH_SECRET belum diisi di Netlify (minimal 16 karakter).' }, 500);
  const body = await request.json().catch(() => ({}));
  const key = String(body.username || '').trim().toLowerCase();
  const pw = String(body.password || '');
  const users = getUsers();

  if (body.register) {
    const code = process.env.INVITE_CODE || '';
    if (code && !safeEqual(code, body.invite || '')) { await sleep(700); return json({ error: 'Kode undangan salah.' }, 403); }
    if (!/^[a-z0-9_]{3,20}$/.test(key)) return json({ error: 'Username 3-20 karakter: huruf, angka, atau _.' }, 400);
    if (pw.length < 8 || pw.length > 72) return json({ error: 'Password minimal 8 karakter (maksimal 72).' }, 400);
    if (Object.hasOwn(users, key)) return json({ error: 'Username sudah dipakai.' }, 409);
    const { modified } = await db().setJSON(key, hashPassword(pw), { onlyIfNew: true });
    if (!modified) return json({ error: 'Username sudah dipakai.' }, 409);
    return json({ token: sign(key), user: key });
  }

  let ok = false;
  if (Object.hasOwn(users, key)) ok = safeEqual(users[key], pw);
  else if (/^[a-z0-9_]{3,20}$/.test(key)) {
    const rec = await db().get(key, { type: 'json' });
    ok = !!rec && safeEqual(rec.hash, hashPassword(pw, rec.salt).hash);
  }
  if (!ok) { await sleep(700); return json({ error: 'Username atau password salah.' }, 401); }
  return json({ token: sign(key), user: key });
};

export const config = { path: '/api/login', rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
