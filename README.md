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
Chat dijalankan oleh mesin buatan sendiri di `src/nova-brain.js`. Tidak butuh API key, tidak memanggil layanan luar, dan tidak mengunduh model. Semua jalan di browser.

Menambah pengetahuan: buka `src/nova-brain.js`, tambah satu objek di daftar `INTENTS`:

    { id: 'nama', k: [['kata kunci', 4], ['frasa lain', 3]], a: 'jawaban Nova' }

Angka di kata kunci adalah bobot (makin spesifik, makin besar).
