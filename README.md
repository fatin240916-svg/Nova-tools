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
Mesin buatan sendiri, tanpa API key dan tanpa model luar (`src/nova-brain.js`, `src/nova-school.js`).
- Matematika: hitungan, persen, persamaan linear dan kuadrat, luas/keliling bangun datar.
- Pengetahuan sekolah: hanya yang ada di `FACTS`. Tambah baris untuk menambah materi.
- Bahasa: Indonesia; Inggris dasar; Arab, Rusia, Thai (sapaan, hitungan, sebagian fakta); Mandarin, Jepang, Korea (sapaan, hitungan).
- Belajar: `ajari: pertanyaan = jawaban` (tersimpan di browser masing-masing).
