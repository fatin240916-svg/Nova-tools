// AI yang berjalan di browser pengunjung (WebLLM). Tanpa API key.
const SYSTEM = 'Kamu Nova, asisten di website NovaTools (preset Alight Motion, Foto HD, Upload HD, download TikTok, tools). Jawab singkat, santai, dalam Bahasa Indonesia. Kalau tidak tahu, katakan tidak tahu. Kalau pengguna ingin bunuh diri atau menyakiti diri, sarankan hubungi 119 ext 8 atau 112.';
let engine = null, choice = null;

// Mengembalikan engine, atau null kalau tidak didukung / ditolak (lalu pakai server).
export async function localAI(onStatus) {
  if (engine) return engine;
  if (choice === false || !navigator.gpu) return null;
  const adapter = await navigator.gpu.requestAdapter().catch(() => null);
  if (!adapter) return null;
  if (choice === null) choice = confirm('Aktifkan AI di perangkat ini? Perlu unduh model sekitar 1 GB (sekali saja, pakai Wi-Fi). Pilih Batal untuk memakai bot biasa.');
  if (!choice) return null;
  try {
    const { CreateMLCEngine } = await import('@mlc-ai/web-llm');
    const size = adapter.features.has('shader-f16') ? 'q4f16_1' : 'q4f32_1';
    engine = await CreateMLCEngine(`Qwen2.5-1.5B-Instruct-${size}-MLC`, {
      initProgressCallback: (p) => onStatus(`Menyiapkan AI… ${Math.round((p.progress || 0) * 100)}%`),
    });
  } catch (e) {
    console.error(e); choice = false; engine = null;
  }
  return engine;
}

export async function localReply(ai, history, onText) {
  const stream = await ai.chat.completions.create({
    messages: [{ role: 'system', content: SYSTEM }, ...history.slice(-8)],
    stream: true, max_tokens: 400, temperature: 0.6,
  });
  let got = '';
  for await (const part of stream) { got += part.choices[0]?.delta?.content || ''; onText(got); }
  return got;
}
