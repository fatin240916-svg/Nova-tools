# NovaTools (versi Netlify)

## Deploy
1. Upload isi folder ini ke repo GitHub.
2. app.netlify.com > Add new site > Import an existing project > pilih repo > Deploy.
3. Site configuration > Environment variables: isi USERS, AUTH_SECRET, (opsional) INVITE_CODE dan RAPIDAPI_KEY.
4. Deploys > Trigger deploy > Deploy site.

## Jalankan di komputer
    npm install
    npx netlify dev

## Preset sendiri
Edit public/presets.json, bagian "koleksi": { "fmt": "5MB", "url": "https://..." }

## Nova AI (chat)
Dua mode, otomatis:

1. **AI online** (`netlify/functions/chat.js`): memakai Claude lewat `ANTHROPIC_API_KEY`. Paham banyak bahasa, bisa ngobrol bebas dan menemani curhat. Perlu key yang valid dan saldo kredit.
2. **Mesin lokal** (`src/nova-brain.js`): dipakai kalau key kosong, ditolak, atau server error. Tanpa internet/API. Hanya paham Indonesia dan Inggris dasar, tapi tetap bisa menjawab soal NovaTools, caption, ide konten, hitungan.

Mode aktif ditampilkan di bawah judul menu Nova AI. Jika AI online gagal, alasan singkatnya tampil di sana, dan detailnya ada di Netlify > Logs > Functions > chat.

Menambah pengetahuan mesin lokal: tambah satu objek di `INTENTS` pada `src/nova-brain.js`.
