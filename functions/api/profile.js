import { guard, json } from '../_lib/auth.js';

const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

export async function onRequest({ request, env }) {
  const g = await guard(request, env); if (g.fail) return g.fail;
  if (!env.NOVA_KV) return json({ error: 'KV NOVA_KV belum terpasang di Cloudflare.' }, 500);
  const k = 'profile:' + g.user;
  if (request.method === 'GET') return json((await env.NOVA_KV.get(k, { type: 'json' })) || {});
  if (request.method !== 'POST') return json({ error: 'Method tidak didukung.' }, 405);
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || '').trim().slice(0, 30);
  const photo = String(body.photo || '');
  if (photo && (photo.length > 100000 || !PHOTO.test(photo))) return json({ error: 'Foto tidak valid atau terlalu besar.' }, 400);
  await env.NOVA_KV.put(k, JSON.stringify({ name, photo }));
  return json({ name, photo });
}
