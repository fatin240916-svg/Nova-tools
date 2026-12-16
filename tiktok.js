import { guard } from './_auth.js';
import { tikwm, absTikwm } from './_util.js';

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const url = String(req.query.url || '').trim();
  if (!/^https?:\/\/([a-z0-9-]+\.)*(tiktok\.com|tiktokv\.com)\//i.test(url))
    return res.status(400).json({ error: 'Tempel link TikTok yang valid.' });
  try {
    const d = await tikwm('/', { url, hd: '1' });
    res.json({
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
    res.status(502).json({ error: e.message || 'Gagal mengambil video.' });
  }
}
