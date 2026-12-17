// Voice changer: rekam atau pilih audio, ubah jadi suara anime, simpan WAV.
const PRESET = { cewe: 1.45, cowo: 0.88 };

// Geser nada tanpa mengubah durasi: panjangkan (overlap-add yang diselaraskan), lalu resample.
export function shift(x, p, rate) {
  const n = Math.round(rate * 0.04), hop = n >> 1, seek = Math.round(rate * 0.008);
  const y = new Float32Array(Math.ceil(x.length * p) + n);
  let prev = 0;
  for (let o = 0; o + n < y.length; o += hop) {
    const ideal = Math.round(o / p);
    let best = ideal, top = -Infinity;
    if (o) for (let c = Math.max(0, ideal - seek); c <= ideal + seek; c += 2) {
      let s = 0;
      for (let i = 0; i < hop; i += 4) s += (x[c + i] || 0) * (x[prev + hop + i] || 0);
      if (s > top) { top = s; best = c; }
    }
    for (let i = 0; i < n; i++) y[o + i] += (x[best + i] || 0) * (o || i >= hop ? 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n) : 1);
    prev = best;
  }
  const out = new Float32Array(x.length);
  for (let i = 0; i < out.length; i++) { const t = i * p, j = Math.floor(t); out[i] = y[j] + ((y[j + 1] || 0) - y[j]) * (t - j); }
  return out;
}

function wav(data, rate) {
  const v = new DataView(new ArrayBuffer(44 + data.length * 2));
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + data.length * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, data.length * 2, true);
  data.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 32767, true));
  return new Blob([v], { type: 'audio/wav' });
}

export function initChanger(anchor) {
  const box = document.createElement('details');
  box.innerHTML = `<summary>🎙️ Voice Changer</summary>
    <p class="mut">Rekam atau pilih file suara (maks 30 detik), pilih karakter, lalu simpan.</p>
    <button type="button" class="btn" id="crec">⏺ Rekam</button> <input type="file" accept="audio/*" id="cfile" class="inp">
    <div><button type="button" class="btn ghost" data-p="cewe">Suara cewe</button> <button type="button" class="btn ghost" data-p="cowo">Suara cowo</button></div>
    <audio id="cout" controls hidden style="width:100%"></audio><a id="cdl" class="btn ghost" hidden>⬇ Simpan WAV</a><div class="mut" id="cstat"></div>`;
  anchor.before(box);
  const q = (s) => box.querySelector(s), say = (t) => { q('#cstat').textContent = t; };
  let src = null, rec = null;
  const load = async (blob) => {
    try {
      const ac = new AudioContext(), b = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close();
      src = { data: b.getChannelData(0).slice(0, b.sampleRate * 30), rate: b.sampleRate };
      say('Suara siap. Pilih cewe atau cowo.');
    } catch { say('File suara tidak bisa dibaca.'); }
  };
  q('#cfile').onchange = (e) => e.target.files[0] && load(e.target.files[0]);
  q('#crec').onclick = async () => {
    if (rec) return rec.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), parts = [];
      rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => parts.push(e.data);
      rec.onstop = () => { clearTimeout(limit); stream.getTracks().forEach((t) => t.stop()); rec = null; q('#crec').textContent = '⏺ Rekam'; load(new Blob(parts)); };
      const limit = setTimeout(() => rec && rec.stop(), 30000);
      rec.start(); q('#crec').textContent = '⏹ Selesai'; say('Merekam…');
    } catch { say('Mikrofon belum diizinkan.'); }
  };
  box.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => {
    if (!src) return say('Rekam atau pilih file dulu.');
    const url = URL.createObjectURL(wav(shift(src.data, PRESET[b.dataset.p], src.rate), src.rate));
    q('#cout').src = url; q('#cout').hidden = false; q('#cout').play();
    q('#cdl').href = url; q('#cdl').download = 'halo.wav'; q('#cdl').hidden = false;
    say('Ganti nama file jadi halo, ketawa, atau bingung sesuai isinya.');
  }; });
}
