# NovaTools

Preset Radar, Foto HD (AI), Upload HD, Download TikTok, Store, Histori.

## Jalankan di komputer (opsional)
    npm install
    npx vercel dev      # login, preset, dan download butuh API, jadi pakai vercel dev (bukan npm run dev)

## Deploy ke Vercel
1. Upload folder ini ke GitHub (repo baru).
2. vercel.com > Add New > Project > pilih repo > Deploy.
3. Settings > Environment Variables, isi:
   - USERS = admin:passwordmu,teman:passwordteman
   - AUTH_SECRET = teks acak panjang
4. Deployments > Redeploy.

## Menambah preset sendiri
Edit public/presets.json, isi "koleksi":
    { "fmt": "5MB", "url": "https://..." }

## Catatan
- Download dan pencarian TikTok memakai layanan pihak ketiga (tikwm.com). Jika layanan itu berubah atau membatasi, edit api/_util.js dan api/preset.js.
- Foto HD memakai model AI yang diunduh browser sekali, lalu di-cache.
