import { getUsers, safeEqual, sign, authUser } from './_auth.js';
import { sleep } from './_util.js';

export default async function handler(req, res) {
  // GET: cek apakah token masih berlaku
  if (req.method === 'GET') {
    const u = authUser(req);
    return u ? res.json({ user: u }) : res.status(401).json({ error: 'Sesi habis.' });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method tidak didukung.' });
  const { username = '', password = '' } = req.body || {};
  const users = getUsers();
  const key = String(username).trim().toLowerCase();
  const ok = key in users && safeEqual(users[key], password);
  if (!ok) { await sleep(700); return res.status(401).json({ error: 'Username atau password salah.' }); }
  return res.json({ token: sign(key), user: key });
}
