import { getUsers, safeEqual, sign, authUser, hashPassword, hasSecret, json } from '../_lib/auth.js';
import { sleep } from '../_lib/util.js';

const NAME = /^[a-z0-9_]{3,20}$/;

export async function onRequest({ request, env }) {
  if (request.method === 'GET') {
    const u = await authUser(request, env);
    return u ? json({ user: u }) : json({ error: 'Sesi habis.' }, 401);
  }
  if (request.method !== 'POST') return json({ error: 'Method tidak didukung.' }, 405);
  if (!hasSecret(env)) return json({ error: 'AUTH_SECRET belum diisi di Cloudflare (minimal 16 karakter).' }, 500);
  if (!env.NOVA_KV) return json({ error: 'KV NOVA_KV belum terpasang di Cloudflare.' }, 500);

  const body = await request.json().catch(() => ({}));
  const key = String(body.username || '').trim().toLowerCase();
  const pw = String(body.password || '');
  const users = getUsers(env);

  if (body.register) {
    if (!NAME.test(key)) return json({ error: 'Username 3-20 karakter: huruf, angka, atau _.' }, 400);
    if (pw.length < 8 || pw.length > 72) return json({ error: 'Password minimal 8 karakter (maksimal 72).' }, 400);
    if (Object.hasOwn(users, key)) return json({ error: 'Username sudah dipakai.' }, 409);
    if (await env.NOVA_KV.get('user:' + key)) return json({ error: 'Username sudah dipakai.' }, 409);
    await env.NOVA_KV.put('user:' + key, JSON.stringify(await hashPassword(pw)));
    return json({ token: await sign(env, key), user: key });
  }

  let ok = false;
  if (Object.hasOwn(users, key)) ok = await safeEqual(users[key], pw);
  else if (NAME.test(key)) {
    const rec = await env.NOVA_KV.get('user:' + key, { type: 'json' });
    ok = !!rec && (await safeEqual(rec.hash, (await hashPassword(pw, rec.salt)).hash));
  }
  if (!ok) { await sleep(700); return json({ error: 'Username atau password salah.' }, 401); }
  return json({ token: await sign(env, key), user: key });
}
