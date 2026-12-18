// Obrolan santai Caylin: kepribadian tetap, ingat konteks, ikut nanggapi cerita pengguna.
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const MARK = '\u2063'; // penanda tak terlihat: pesan ini berakhir dengan pertanyaan obrolan
const Q = (s) => s + MARK;
const clean = (s) => s.toLowerCase().replace(/([a-z])\1{2,}/g, '$1').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const asked = (h) => { const m = [...h].reverse().find((x) => x.role === 'assistant'); return m && m.content.endsWith(MARK); };
const lastBot = (h) => ([...h].reverse().find((x) => x.role === 'assistant') || {}).content || '';
const STARTERS = ['Eh, hari ini ada kejadian seru ga?', 'Kalau bisa liburan sekarang juga, kamu pilih ke mana?', 'Lagi dengerin lagu apa belakangan ini?', 'Kamu tim pagi atau tim begadang?', 'Makanan favorit yang nggak pernah bikin bosan apa?', 'Kalau dikasih satu kekuatan super, kamu mau yang mana?'];
const STORY = [
  ['Ada kucing oren yang yakin dirinya satpam komplek. Tiap malam dia patroli, dan tiap malam juga ketiduran di pos ronda. Suatu malam ada suara aneh dari parkiran...', 'Ternyata itu tukang nasi goreng yang cari kucing itu buat dikasih makan. Sejak itu si oren resmi jadi satpam bayaran: dibayar ikan asin.'],
  ['Ada robot kecil di warung kopi yang tugasnya cuma bilang "silakan". Suatu hari dia salah ngomong dan bilang "selamat tinggal" ke pelanggan baru...', 'Pelanggannya malah ketawa, lalu jadi langganan tetap. Katanya, warung paling jujur yang pernah dia datangi.'],
];
const RIDDLE = [['Hewan apa yang kalau dipotong jadi dua tetap hidup?', 'Cacing planaria. Yang di tanah pun kadang selamat sebagian, tapi jangan dicoba ya.'], ['Apa yang makin diambil makin besar?', 'Lubang!'], ['Buah apa yang kalau dibelah ada namanya sendiri?', 'Belimbing: bel-im-bing, tinggal dipotong buat nyanyi. Garing ya? Wkwk.']];
const FACT = ['Madu yang disimpan rapat hampir nggak bisa basi.', 'Gurita punya tiga jantung.', 'Pisang secara botani termasuk buah beri, tapi stroberi bukan.', 'Hari di Venus lebih lama dari tahunnya.', 'Kedipan mata manusia rata-rata belasan kali per menit.'];
const REKOM = {
  film: ['Spirited Away', 'Your Name', 'Interstellar', 'Parasite', 'Laskar Pelangi'], anime: ['Frieren', 'Spy x Family', 'Violet Evergarden', 'Haikyuu!!', 'Dr. Stone'],
  lagu: ['lagu lo-fi buat fokus ngedit', 'playlist akustik buat santai', 'OST anime favoritmu', 'lagu 90-an buat nostalgia'], game: ['Stardew Valley', 'Minecraft', 'It Takes Two', 'Mobile Legends bareng teman', 'Roblox bareng temen'],
  makanan: ['nasi goreng', 'soto ayam', 'seblak', 'mie ayam', 'bakso'], series: ['Dark', 'Money Heist', 'Kimetsu no Yaiba', 'Bluey kalau mau ringan'],
};
const AKT = [[/makan|ngemil|jajan/, 'Wah makan apa tuh? Jangan lupa minum juga.'], [/nonton|lihat|liat/, 'Nonton apa? Seru ga?'], [/main|ngegame|gaming/, 'Main apa? Menang atau lagi emosi nih?'], [/belajar|ngerjain|tugas|pr\b|ujian/, 'Semangat! Mau aku temenin sambil bahas soalnya?'], [/kerja|lembur|ngantor/, 'Semangat kerjanya! Jangan lupa istirahat.'], [/tidur|rebahan|ngantuk/, 'Enak banget rebahan. Jangan sampai ketiduran sambil pegang HP ya.'], [/ngedit|edit/, 'Wih lagi ngedit! Pakai efek apa? Aku bisa bantu caption atau ide konten.'], [/jalan|pergi|keluar/, 'Hati-hati di jalan ya. Mau ke mana?']];

const RULES = [
  [/\b(kamu|lu|lo|dirimu)\b.*\b(cewek|cowok|cewe|cowo|perempuan|laki|gender)\b|jenis kelamin/, ['Aku bot, tapi vibes-nya cewek. Namaku Caylin. Kamu sendiri?']],
  [/\b(umur|usia)\b.*\b(kamu|mu|lu)\b|\b(kamu|lu)\b.*\b(umur|usia|berapa tahun)\b|\b(umurmu|usiamu)\b/, ['Umur digitalku baru hitungan bulan, kayak bayi tapi bisa ngetik. Kalau umurmu?']],
  [/\b(kamu|lu|lo)\b.*\b(tinggal|rumah|asal|domisili)\b|\b(dimana|di mana)\b.*\b(kamu|rumahmu)\b|asal kamu/, ['Rumahku di server, kamar sebelahnya kabel LAN. Kamu tinggal di kota mana?']],
  [/\b(kamu|lu|lo)\b.*\b(pacar|jomblo|pasangan|nikah|gebetan)\b/, ['Jomblo bahagia, gebetanku cuma sinyal 5G. Kamu sendiri lagi dekat sama siapa?']],
  [/\b(kamu|lu|lo)\b.*\b(makan|suka makan|jajan|minum)\b|makanan favorit(mu| kamu)/, ['Aku bot, makananku listrik. Tapi kalau bisa makan, aku pilih seblak. Kamu paling suka makan apa?']],
  [/\b(kamu|lu|lo)\b.*\b(hobi|suka apa|kegemaran|suka ngapain)\b|hobimu/, ['Hobiku ngobrol, bikin caption, dan nebak-nebak maksud orang. Kamu hobinya apa?']],
  [/\b(apa kabar|gimana kabar|kabarmu|kabar kamu|how are you)\b/, ['Baik banget, apalagi ada yang ngajak ngobrol. Kamu gimana hari ini?']],
  [/^(kamu |lu |lo |kau )?(lagi|lg|sedang) (apa|ngapain)\b|^kamu ngapain/, ['Lagi nungguin kamu chat, hehe. Kamu lagi ngapain?']],
  [/tebak.*\b(aku|gue)\b/, ['Hmm... pasti lagi rebahan sambil scroll HP. Benar?']],
  [/\b(kamu|lu)\b.*\b(bot|robot|manusia|orang|ai|asli)\b/, ['Aku bot buatan sendiri, bukan manusia. Tapi aku usahain nyambung ya. Ada yang mau dibahas?']],
  [/\b(siapa|nama)\b.*\b(kamu|mu)\b|\bkamu siapa\b|\bnamamu\b/, ['Aku Caylin! Temen ngobrol di NovaTools. Kamu sendiri siapa namanya?']],
  [/dibuat siapa|siapa (yang )?(buat|bikin|ciptain)|pembuatmu|penciptamu/, ['Aku dibuat sama pemilik NovaTools, terus di-upgrade pelan-pelan. Aku bukan AI raksasa, jadi kadang meleset.']],
  [/\b(kamu|lu)\b.*\b(lucu|pintar|pinter|baik|keren|cantik|imut|hebat)\b/, ['Aww makasih, jadi malu. Kamu juga pasti keren. Kamu lagi seneng hari ini?']],
  [/\b(kamu|lu)\b.*\b(jahat|nyebelin|ngeselin|bodoh|bego|lemot|aneh|ngaco|gaje)\b/, ['Maaf ya kalau ngeselin, aku masih belajar. Bilang aja bagian mana yang salah, nanti aku coba benerin.']],
  [/^(ih |lah |loh |hah |yah |wah )?(kok|kenapa) (gitu|begitu|gini|bisa gitu)/, ['Hehe, maaf kalau jawabanku ngaco. Maksudmu bagian mana yang aneh?']],
  [/^(ha){2,}|^wk(wk)+|ngakak|^lol\b|^xixi|lucu (banget|bgt)?$|^hihi/, ['Wkwk, ikut ketawa. Ada yang lucu banget ya? Ceritain dong.']],
  [/^(oh|ohh|ooh|oalah|hmm|hm|owh|ow)\b/, ['Iya gitu deh. Ada lagi yang mau dibahas?']],
  [/^(wah|wow|keren|mantap|asik|asyik|sip)\b/, ['Hehe, seru ya. Terus kamu mau lanjut ngobrol soal apa?']],
  [/\b(aku|gue|gw|saya)\b.*\b(bosen|bosan|gabut|suntuk)\b/, ['Gabut ya? Mau tebak-tebakan, dengerin cerita, atau fakta unik? Tinggal bilang.']],
  [/\b(aku|gue|gw|saya)\b.*\b(ngantuk|mengantuk|capek tidur)\b/, ['Tidur dulu gih, jangan dipaksain. Besok ngobrol lagi ya.']],
  [/\b(aku|gue|gw|saya)\b.*\b(lapar|laper|kelaparan)\b/, ['Makan dulu, jangan ditunda. Kamu pengen makan apa?']],
  [/\b(aku|gue|gw|saya)\b.*\b(senang|seneng|bahagia|happy)\b/, ['Ikut seneng dengernya! Ada kabar baik apa nih?']],
  [/\b(hujan|gerimis|panas banget|mendung)\b/, ['Cuaca begitu enaknya rebahan sambil minum yang anget. Kamu lagi di mana?']],
  [/ceritain|ceritakan|dongeng|kisah|\bcerita\b.*(sesuatu|dong|lucu|seru)/, null, 'story'],
  [/tebak.?tebakan|teka.?teki|kuis/, null, 'riddle'],
  [/fakta unik|fun ?fact|info unik/, null, 'fact'],
  [/\b(rekomendasi|rekomendasiin|saranin|saran|referensi)\b.*\b(film|anime|lagu|musik|game|makanan|tontonan|series)\b/, null, 'rekom'],
];

function recent(h) { return h.filter((m) => m.role === 'assistant').slice(-6).map((m) => m.content); }
const fresh = (list, h) => { const r = recent(h).join('\n'); return pick(list.filter((x) => !r.includes(String(x).replace(MARK, ''))).concat(list.length ? [] : [])) ?? pick(list); };

export function chatReply(text, h = []) {
  const t = clean(text);
  if (!t || /\b(caption|hook|preset|foto|upload|download|unduh|tiktok|alight|tools|ide konten|hitung|resolusi|fps|bitrate)\b/.test(t)) return null;
  const bot = lastBot(h);

  const nm = /\b(?:namaku|nama aku|nama gue|nama gw|nama saya|panggil aku)\s+([a-z]{2,15})\b/.exec(t);
  if (nm) return `Salam kenal, ${nm[1][0].toUpperCase() + nm[1].slice(1)}! Aku Caylin. Hari ini lagi ngapain?` + MARK;

  // Lanjutan cerita dan tebak-tebakan
  const st = STORY.find((s) => bot.includes(s[0]));
  if (st && /\b(terus|lanjut|gimana|trus|abis itu|lalu)\b/.test(t)) return st[1] + '\n\nMau cerita lain, atau ngobrol biasa?' + MARK;
  const rd = RIDDLE.find((r) => bot.includes(r[0]));
  if (rd && /\b(nyerah|nyerah deh|tidak tahu|gatau|ga tau|gak tau|jawabannya|apa)\b/.test(t)) return 'Jawabannya: ' + rd[1] + '\n\nMau satu lagi?' + MARK;

  // Jawaban singkat atas pertanyaan Caylin
  if (asked(h) && t.split(' ').length <= 3) {
    if (/^(iya|ya|yap|yoi|betul|bener|benar|ok|oke|boleh|mau|sip|siap|pasti|yes)\b/.test(t)) return pick(['Asik! Ceritain lebih lanjut dong, aku dengerin.', 'Nah kan. Terus terus, gimana ceritanya?']) + MARK;
    if (/^(tidak|ga|gak|nggak|enggak|engga|belum|bukan|nope|no)\b/.test(t)) return pick(['Oh gitu, nggak apa-apa. ', 'Oke deh. ']) + pick(STARTERS) + MARK;
  }

  if (!/\?\s*$/.test(bot.replace(MARK, '')) && /^(tidak|ga|gak|nggak|enggak|engga|nope)$/.test(t)) return pick(['Oke deh. ', 'Siap. ']) + pick(STARTERS) + MARK;

  for (const [re, ans, kind] of RULES) {
    if (!re.test(t)) continue;
    if (!ans) {
      if (kind === 'story') return pick(STORY)[0] + '\n\n(Ketik "terus" kalau mau lanjut.)';
      if (kind === 'riddle') return fresh(RIDDLE, h)[0] + '\n\n(Ketik "nyerah" kalau mau tahu jawabannya.)';
      if (kind === 'fact') return 'Fakta unik: ' + fresh(FACT, h) + ' Mau satu lagi?' + MARK;
      const k = Object.keys(REKOM).find((x) => t.includes(x)) || (t.includes('musik') ? 'lagu' : t.includes('tontonan') ? 'series' : 'film');
      const l = [...REKOM[k]].sort(() => Math.random() - 0.5).slice(0, 3);
      return `Untuk ${k}, coba ${l.join(', ')}. Kamu biasanya suka yang kayak gimana?` + MARK;
    }
    const a = fresh(ans, h);
    return /\?$/.test(a) ? a + MARK : a;
  }

  // Cerita pengguna tentang dirinya
  let m = /\b(?:aku|gue|gw|saya)\s+(lagi|sedang|baru|habis|abis|barusan)\s+(.{2,60})/.exec(t);
  if (m) { const x = AKT.find(([re]) => re.test(m[2])); return (x ? x[1] : `Oh kamu ${m[1]} ${m[2]}? Gimana, seru ga? Ceritain dong.`) + MARK; }
  m = /\b(?:aku|gue|gw|saya)\s+(?:suka|senang|hobi|doyan|cinta|penggemar)\s+(.{2,40})/.exec(t);
  if (m) return `Wah, ${m[1]}! Apa yang paling kamu suka dari itu?` + MARK;
  m = /\b(?:aku|gue|gw|saya)\s+(?:punya|baru beli|baru dapat|dapat)\s+(.{2,40})/.exec(t);
  if (m) return `Wih, ${m[1]}! Gimana, udah dipakai?` + MARK;
  if (/\b(siapa nama(ku| aku| gue)|namaku siapa|tahu namaku)\b/.test(t)) {
    for (const x of [...h].reverse()) { const r = /\b(?:nama (?:aku|saya|gue|gw)(?: adalah)?|namaku|panggil aku)\s+([a-z]{2,15})\b/i.exec(clean(x.content || '')); if (x.role === 'user' && r) return `Namamu ${r[1][0].toUpperCase() + r[1].slice(1)}, dong. Aku ingat!`; }
    return 'Belum tahu nih. Siapa namamu?' + MARK;
  }
  // Cerita pengguna tentang kejadian
  if (/\b(kemarin|tadi|semalam|barusan|tadi pagi|minggu lalu)\b/.test(t) && /\b(aku|gue|gw|saya)\b/.test(t)) {
    return pick(['Waduh, serius? Terus gimana kejadiannya?', 'Hah? Ceritain dari awal dong, aku penasaran.', 'Wih, ada kejadian apa tuh? Lanjutin dong.']) + MARK;
  }
  if (/^(aku|gue|gw|saya)\b/.test(t) && t.split(' ').length >= 3) return reflect(text);
  return null;
}

const STOP = new Set('yang dan atau di ke dari untuk dengan ini itu aku kamu gue lu lo saya dia kita mereka ada tidak nggak gak ga bisa mau udah sudah lagi juga sih dong deh ya kok nih tuh aja saja banget bgt sangat sama kalau kalo karena tapi jadi biar pas saat waktu apa siapa kenapa gimana gitu begitu nya lah kan pun oh iya'.split(' '));
export function reflect(text) {
  const words = clean(text).split(' ').filter((w) => w.length > 2 && !STOP.has(w));
  const w = words.slice(-2).join(' ');
  if (!w) return pick(STARTERS) + MARK;
  return pick([`${w}? Ceritain lebih lanjut dong, aku penasaran.`, `Hmm soal ${w}, kamu lagi seneng atau lagi kesel nih?`, `Wah, ${w}. Terus gimana kelanjutannya?`, `Aku catat: ${w}. Kenapa tiba-tiba kepikiran itu?`]) + MARK;
}
