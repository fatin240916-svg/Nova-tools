// Menanggapi ketikan asal dan pertanyaan ngawur.
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const SINGKAT = new Set(['yg', 'gk', 'ga', 'gw', 'lu', 'sm', 'dgn', 'tdk', 'knp', 'gmn', 'bgt', 'jg', 'sdh', 'blm', 'klo', 'trs', 'bs', 'tq', 'thx', 'pls', 'xml', 'mp3', 'mp4', 'jpg', 'png', 'hd', 'fps', 'mbps', 'qr', 'fyp', 'brp', 'dmn', 'kpn', 'krn', 'dr', 'utk', 'bkn']);

function kataAsal(w) {
  if (SINGKAT.has(w) || /\d/.test(w) || w.length < 4) return false;
  if (/^(wk|kw|ha|he|hi)+[wkh]*$/.test(w)) return false;
  return !/[aiueo]/.test(w) || /[^aiueo]{5,}/.test(w) || /(asd|sdf|dfg|fgh|ghj|hjk|jkl|qwe|zxc|xcv)/.test(w) || /(.{2,3})\1{2,}/.test(w);
}

export function gibberish(text) {
  const t = text.toLowerCase().trim();
  if (/^(wk|kw){2,}[wk]*$|^(ha){2,}h?$|^(he){2,}$/.test(t)) return 'Wkwk, ada yang lucu? Cerita dong, atau mau aku kasih satu lelucon?';
  if (/^[?!.,\s]+$/.test(t)) return 'Cuma tanda baca nih. Lagi bingung? Tulis aja pelan-pelan, aku tunggu.';
  const words = t.split(/[^a-z0-9]+/).filter(Boolean);
  if (words.length && words.filter(kataAsal).length / words.length >= 0.6) {
    return pick(['Kayaknya keyboard-mu habis diduduki kucing. Mau tanya apa sebenarnya?', 'Itu kode rahasia ya? Aku belum punya kuncinya. Coba ketik ulang pakai kata biasa.', 'Aku nggak bisa membaca yang itu. Coba tulis lagi, misalnya "cara pakai Foto HD".']);
  }
  return null;
}

// Dipakai saat tidak ada topik yang cocok.
export function ngawur(text) {
  const t = text.toLowerCase();
  const tanya = /\?|^(apa|kenapa|mengapa|bisa|kok|emang|apakah|gimana|bagaimana|siapa|kapan|di ?mana|berapa)\b/.test(t.trim());
  if (!tanya) return null;
  if (/^\s*(kenapa|mengapa|kok)\b/.test(t)) return 'Jujur aku nggak tahu kenapanya, dan aku nggak mau ngarang. Teorimu sendiri apa?';
  if (/^\s*(bisa|emang|apakah)\b/.test(t)) return 'Hmm, pertanyaan unik. Aku nggak bisa memastikan. Konteksnya gimana?';
  return pick(['Pertanyaannya di luar nalar bot kecil kayak aku. Maksudmu yang mana, bisa diperjelas?', 'Aku belum punya jawaban yang benar buat itu. Kalau soal edit video, preset, atau hitungan, aku lebih jago.']);
}
