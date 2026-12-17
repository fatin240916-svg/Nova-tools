import { getStore } from '@netlify/blobs';
import { guard, json } from '../lib/auth.js';

const db = () => getStore({ name: 'profiles', consistency: 'strong' });
const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

export default async (request) => {
  const g = guard(request); if (g.fail) return g.fail;
  if (request.method === 'GET') return json((await db().get(g.user, { type: 'json' })) || {});
  if (request.method !== 'POST') return json({ error: 'Method tidak didukung.' }, 405);
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || '').trim().slice(0, 30);
  const photo = String(body.photo || '');
  if (photo && (photo.length > 100000 || !PHOTO.test(photo))) return json({ error: 'Foto tidak valid atau terlalu besar.' }, 400);
  await db().setJSON(g.user, { name, photo });
  return json({ name, photo });
};

export const config = { path: '/api/profile' };
