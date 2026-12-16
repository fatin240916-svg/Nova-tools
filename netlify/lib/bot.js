// Nova: bot buatan sendiri berbasis kata kunci. Tanpa API key, tanpa layanan luar.
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Urutan penting: aturan paling atas menang jika skornya sama.
// Untuk menambah pengetahuan, cukup tambah satu baris { k: [...kata kunci], a: [...jawaban] }.
const RULES = [
  { k: ['foto hd', 'foto', 'pertajam', 'buram', 'blur', 'jernih'], a: ['Cara pakai Foto HD:\n1. Buka menu Foto HD.\n2. Pilih foto (maks 15 MB).\n3. Pilih kualitas: Cepat 2x, Tajam 4x, atau Maksimal.\n4. Tunggu prosesnya, bandingkan pakai slider, lalu Download HD.'] },
  { k: ['preset', 'alight', 'xml', '5mb', 'import'], a: ['Cara import preset ke Alight Motion:\n1. Preset 5MB: buka link-nya di HP, pilih buka dengan Alight Motion, lalu Import.\n2. Preset XML: unduh file .xml, buka, pilih Alight Motion, lalu Import.\n3. Hasilnya ada di daftar project. Ganti media dengan punyamu.\nCari preset lewat menu Preset.'] },
  { k: ['caption', 'hashtag', 'galau'], a: ['"Udah biasa aja, padahal masih nunggu." #galau #fyp #storywa', '"Yang pergi biarin, yang nyesel belakangan bukan aku." #sad #fyp', '"Kamu cerita lama yang masih sering aku baca." #galau #quotes #fyp'] },
  { k: ['ide', 'konten'], a: ['Ide edit:\n1. Before vs after color grading.\n2. Jedag jedug dari foto liburan.\n3. Tutorial satu efek dalam 15 detik.', 'Ide edit:\n1. Transisi outfit ikut beat.\n2. Video "POV" dengan teks bergerak.\n3. Rekap satu minggu dalam 20 detik.'] },
  { k: ['pecah', 'upload', 'kualitas', '60fps', 'kompres tiktok'], a: ['Biar upload tetap tajam:\n1. Proses dulu di menu Upload HD (Ultra Original).\n2. Di TikTok, aktifkan "Unggah kualitas tinggi".\n3. Pakai Wi-Fi yang stabil dan jangan edit ulang di TikTok.'] },
  { k: ['download', 'unduh', 'watermark', 'mp3'], a: ['Cara download:\n1. Salin link video TikTok.\n2. Buka menu Download, tekan Tempel.\n3. Tekan Ambil Video, lalu pilih video, MP3, atau foto.'] },
  { k: ['qr', 'palet', 'frame', 'kompres', 'resize', 'audio', 'tools'], a: ['Di menu Tools ada: Kompres Foto, QR Code, Ambil Frame, Video ke Audio (WAV), dan Palet Warna.'] },
  { k: ['capek', 'sedih', 'curhat', 'stres', 'kesel'], a: ['Kedengarannya lagi berat ya. Mau cerita apa yang terjadi? Cerita ke orang yang kamu percaya juga bisa bantu banget.'] },
  { k: ['ngobrol', 'santai', 'bosan', 'gabut'], a: ['Boleh! Lagi sibuk ngedit apa akhir-akhir ini?', 'Gas. Video favorit yang pernah kamu edit tentang apa?'] },
  { k: ['halo', 'hai', 'hi', 'hello', 'pagi', 'siang', 'malam'], a: ['Halo! Mau dibantu soal preset, foto HD, upload, atau caption?'] },
  { k: ['makasih', 'terima kasih', 'thanks'], a: ['Sama-sama! Semangat ngeditnya.'] },
  { k: ['siapa kamu', 'kamu siapa', 'nama kamu'], a: ['Aku Nova, bot bantuan NovaTools. Aku menjawab dari daftar pengetahuan, jadi belum sepintar AI besar.'] },
];

const CRISIS = /(bunuh diri|pengen mati|ingin mati|mau mati|akhiri hidup|nyakitin diri|melukai diri)/;
const CRISIS_REPLY = 'Aku ikut prihatin kamu lagi merasa seberat ini, dan kamu nggak harus menghadapinya sendirian. Tolong hubungi 119 ext 8 sekarang, atau minta orang yang kamu percaya menemani kamu. Kalau dalam bahaya segera, telepon 112 atau pergi ke IGD terdekat.';

export function answer(text) {
  const t = ' ' + text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  if (CRISIS.test(t)) return CRISIS_REPLY;
  let best = null, top = 0;
  for (const r of RULES) {
    const score = r.k.reduce((s, k) => s + (t.includes(' ' + k + ' ') ? k.length : 0), 0);
    if (score > top) { top = score; best = r; }
  }
  return best ? pick(best.a) : 'Aku belum paham yang itu. Coba tanya soal: preset, Foto HD, upload HD, download, tools, caption, atau ide konten.';
}

