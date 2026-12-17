import { initChanger } from './changer.js';
// Dua karakter anime, suara jawaban, dan voice chat.
// Ganti gambar : public/chars/aiko.png atau ren.png
// Voice over   : public/voices/{aiko|ren}/{halo|ketawa|bingung}.mp3
const CHARS = {
  aiko: { name: 'Aiko', female: true, pitch: 1.3, hair: '#f472b6', eye: '#8b5cf6', back: 'M38 92Q30 20 100 18Q170 20 162 92L170 185H30Z' },
  ren: { name: 'Ren', female: false, pitch: 0.8, hair: '#4f7cff', eye: '#14b8a6', back: 'M45 100Q35 20 100 18Q165 20 155 100Z' },
};
const art = (c) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
<path d="${c.back}" fill="${c.hair}"/><path d="M45 200Q55 150 100 150T155 200Z" fill="#3b2d6b"/>
<path d="M55 80Q55 150 100 162Q145 150 145 80Q140 45 100 45T55 80Z" fill="#ffe0cc"/>
<ellipse cx="78" cy="103" rx="9" ry="13" fill="${c.eye}"/><ellipse cx="122" cy="103" rx="9" ry="13" fill="${c.eye}"/>
<circle cx="81" cy="98" r="3.5" fill="#fff"/><circle cx="125" cy="98" r="3.5" fill="#fff"/>
<path d="M90 137Q100 145 110 137" stroke="#b4535f" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M48 95Q40 30 100 28Q160 30 152 95L135 62L122 82L108 55L92 80L78 58L65 84Z" fill="${c.hair}"/></svg>`);

const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* abaikan */ } };
let cur = CHARS[get('nova:char', '')] ? get('nova:char') : 'aiko';
let sound = get('nova:sound', '1') === '1', audio = null, ticket = 0, box = null;

const talking = (on) => box && box.querySelector('img').classList.toggle('talk', on);

export function stopVoice() {
  ticket++;
  if (audio) audio.pause();
  if (window.speechSynthesis) speechSynthesis.cancel();
  talking(false);
}

function tts(text, mine) {
  if (!window.speechSynthesis || mine !== ticket) return;
  const u = new SpeechSynthesisUtterance(text.replace(/[\p{Extended_Pictographic}*_#"]/gu, '').slice(0, 500));
  const c = CHARS[cur], id = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('id'));
  const match = id.find((v) => (c.female ? /gadis|google bahasa|female|wanita/i : /ardi|andika|\bmale|pria/i).test(v.name));
  u.lang = 'id-ID'; u.voice = match || id[0] || null; // Tidak ada suara yang jenisnya cocok: paksa lewat nada.
  u.pitch = match ? c.pitch : c.female ? 2 : 0.6;
  const info = box && box.querySelector('#vstat');
  if (info) info.textContent = 'Suara: ' + (u.voice ? u.voice.name : 'bawaan') + (match ? '' : ' (perangkat tidak punya suara ' + (c.female ? 'cewe' : 'cowo') + ' Indonesia)');
  u.onstart = () => talking(true); u.onend = u.onerror = () => talking(false);
  speechSynthesis.speak(u);
}

export function speak(text) {
  stopVoice();
  if (!sound) return;
  const mine = ticket;
  const clip = /^wkwk/i.test(text) ? 'ketawa' : /^(halo|selamat (pagi|siang|sore|malam))/i.test(text) ? 'halo'
    : /(mantra|belum menangkap|belum nyambung|nggak nyawit|itu apa ya|keyboard)/i.test(text) ? 'bingung' : null;
  if (!clip) return tts(text, mine);
  // Coba .wav (hasil voice changer), lalu .mp3, terakhir suara bawaan.
  const play = (ext, next) => {
    if (mine !== ticket) return;
    audio = new Audio(`/voices/${cur}/${clip}.${ext}`);
    audio.onplay = () => talking(true); audio.onended = audio.onpause = () => talking(false);
    audio.play().catch(next);
  };
  play('wav', () => play('mp3', () => tts(text, mine)));
}

export function initAvatar(send) {
  const chat = document.querySelector('#chat');
  if (box) return;
  box = document.createElement('div');
  box.innerHTML = `<style>#vbox{text-align:center;margin:10px 0}#vbox img{width:150px;height:150px;object-fit:contain}
    #vbox img.talk{animation:bicara .35s infinite alternate}@keyframes bicara{to{transform:translateY(-5px) scale(1.04)}}
    #vbox button{margin:4px}#vbox button.on{border-color:#d946ef}</style>
    <img alt="Karakter AI"><div>${Object.entries(CHARS).map(([k, c]) => `<button type="button" class="btn ghost" data-c="${k}">${c.name}</button>`).join('')}</div>
    <div><button type="button" class="btn" id="vmic">🎤 Bicara</button><button type="button" class="btn ghost" id="vsnd"></button></div>
    <div class="mut" id="vstat" style="font-size:12px"></div>`;
  box.id = 'vbox'; chat.before(box); initChanger(chat);
  const q = (s) => box.querySelector(s);
  const draw = () => {
    const img = q('img'), c = CHARS[cur];
    img.onerror = () => { img.onerror = null; img.src = art(c); };
    img.src = `/chars/${cur}.png`;
    box.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', b.dataset.c === cur));
    q('#vsnd').textContent = sound ? '🔊 Suara nyala' : '🔇 Suara mati';
  };
  box.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { cur = b.dataset.c; set('nova:char', cur); draw(); speak(`Halo, aku ${CHARS[cur].name}!`); }; });
  q('#vsnd').onclick = () => { sound = !sound; set('nova:sound', sound ? '1' : '0'); if (!sound) stopVoice(); draw(); };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  if (!SR) { q('#vmic').disabled = true; q('#vstat').textContent = 'Voice chat butuh Chrome atau Edge.'; }
  q('#vmic').onclick = () => {
    if (rec) return rec.stop();
    stopVoice();
    rec = new SR(); rec.lang = 'id-ID';
    q('#vmic').textContent = '⏹ Berhenti'; q('#vstat').textContent = 'Mendengarkan…';
    rec.onresult = (e) => send(e.results[0][0].transcript);
    rec.onerror = (e) => { q('#vstat').textContent = e.error === 'not-allowed' ? 'Izinkan akses mikrofon dulu.' : 'Suara tidak tertangkap, coba lagi.'; };
    rec.onend = () => { rec = null; q('#vmic').textContent = '🎤 Bicara'; if (q('#vstat').textContent === 'Mendengarkan…') q('#vstat').textContent = ''; };
    rec.start();
  };
  draw();
}
