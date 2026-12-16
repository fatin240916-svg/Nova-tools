import { guard, json } from '../lib/auth.js';
import { answer } from '../lib/bot.js';

const SYSTEM = `Kamu adalah Nova, asisten AI di situs NovaTools. Gaya bicara: bahasa Indonesia santai, ramah, singkat, seperti teman yang jago editing. Boleh ngobrol biasa, bercanda ringan, dan curhat ringan. Jawab to the point, pakai langkah bernomor kalau menjelaskan cara.

Menu di NovaTools (hanya ini, jangan mengarang fitur lain):
- Preset: radar pencari tautan preset Alight Motion (5MB dan XML) dari caption/komentar TikTok, link YouTube, post Telegram publik, atau teks yang ditempel.
- Foto HD: AI memperbesar foto 2x atau 4x di browser, ada slider Asli vs HD.
- Upload HD: render ulang video dengan bitrate tinggi (Ultra Original atau Smooth 60FPS) supaya tidak pecah saat diunggah.
- Download: simpan video TikTok tanpa watermark, MP3, atau foto slide.
- AI: chat ini.
- Tools: kompres dan ubah ukuran foto, QR code, ambil frame dari video, video ke audio WAV, palet warna dari foto.
- Store dan Histori.

Kamu juga bisa bantu: cara import preset XML atau 5MB ke Alight Motion, tips editing video, ide konten, caption dan hashtag TikTok, tips agar kualitas upload tetap tajam, dan pertanyaan umum.
Jika diminta hal berbahaya, ilegal, atau melanggar hak cipta orang lain, tolak dengan sopan dan tawarkan alternatif. Jangan meminta atau menyimpan data pribadi. Jika tidak yakin, bilang tidak yakin.`;

export default async (request) => {
  const g = guard(request); if (g.fail) return g.fail;
  if (request.method !== 'POST') return json({ error: 'Method tidak didukung.' }, 405);
  const key = process.env.ANTHROPIC_API_KEY;

  const body = await request.json().catch(() => ({}));
  let msgs = Array.isArray(body.messages) ? body.messages : [];
  msgs = msgs
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ error: 'Pesan kosong.' }, 400);

  // Tanpa API key: jawab pakai bot buatan sendiri.
  if (!key) {
    const data = { type: 'content_block_delta', delta: { type: 'text_delta', text: answer(msgs[msgs.length - 1].content) } };
    return new Response(`data: ${JSON.stringify(data)}\n\n`, { headers: { 'content-type': 'text/event-stream; charset=utf-8' } });
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.AI_MODEL || 'claude-sonnet-5-5', max_tokens: 1024, stream: true, system: SYSTEM, messages: msgs }),
    });
    if (!r.ok || !r.body) {
      const j = await r.json().catch(() => ({}));
      return json({ error: (j.error && j.error.message) || 'AI sedang tidak bisa dihubungi.' }, 502);
    }
    return new Response(r.body, { headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform' } });
  } catch {
    return json({ error: 'AI sedang tidak bisa dihubungi.' }, 502);
  }
};

export const config = { path: '/api/chat' };
