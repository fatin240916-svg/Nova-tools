import { guard, json } from '../_lib/auth.js';
import { tikwm, absTikwm } from '../_lib/util.js';

export async function onRequest({ request, env }) {
  const g = await guard(request, env); if (g.fail) return g.fail;
  const url = String(new URL(request.url).searchParams.get('url') || '').trim();
  if (!/^https?:\/\/([a-z0-9-]+\.)*(tiktok\.com|tiktokv\.com)\//i.test(url))
    return json({ error: 'Tempel link TikTok yang valid.' }, 400);
  try {
    const d = await tikwm(env, '/', { url, hd: '1' });
    return json({
      title: d.title || '',
      author: (d.author && (d.author.nickname || d.author.unique_id)) || '',
      cover: absTikwm(d.cover),
      video: absTikwm(d.play),
      hd: absTikwm(d.hdplay),
      music: absTikwm(d.music),
      images: (d.images || []).map(absTikwm),
      duration: d.duration || 0,
    });
  } catch (e) {
    return json({ error: e.message || 'Gagal mengambil video.' }, 502);
  }
}
