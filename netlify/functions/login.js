import { getUsers, safeEqual, sign, authUser, json } from '../lib/auth.js';
import { sleep } from '../lib/util.js';

export default async (request) => {
  if (request.method === 'GET') {
    const u = authUser(request);
    return u ? json({ user: u }) : json({ error: 'Sesi habis.' }, 401);
  }
  if (request.method !== 'POST') return json({ error: 'Method tidak didukung.' }, 405);
  const body = await request.json().catch(() => ({}));
  const key = String(body.username || '').trim().toLowerCase();
  const users = getUsers();
  const ok = key in users && safeEqual(users[key], body.password || '');
  if (!ok) { await sleep(700); return json({ error: 'Username atau password salah.' }, 401); }
  return json({ token: sign(key), user: key });
};

export const config = { path: '/api/login' };
