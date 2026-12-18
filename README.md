# NovaTools (versi Cloudflare Pages)

Frontend: Vite (hasil build di `dist`). Backend: Pages Functions di `functions/api/*`.
Data akun daftar & profil disimpan di Cloudflare KV (binding `NOVA_KV`).

## Deploy (lewat GitHub)
Pengaturan project Pages (sudah diatur di dashboard):
- Build command: `npm run build`, output directory: `dist`, root directory: kosong
- Variabel: `NODE_VERSION=20`
- KV binding: `NOVA_KV` (production dan preview)
- Secret: `AUTH_SECRET` (minimal 16 karakter), `RAPIDAPI_KEY`
- Opsional (secret): `USERS` berformat `admin:pass,teman:pass2`

Setiap push ke branch `main` men-deploy otomatis. Folder `functions/` harus ada di root repo.
Jangan menambah `wrangler.toml` dengan `pages_build_output_dir`: file itu akan menggantikan
pengaturan binding dan variabel di dashboard.

## Tes lokal
    cp .dev.vars.example .dev.vars   # edit isinya
    npm run cf:dev

## Catatan
- Akun yang dulu mendaftar di versi Netlify tidak ikut pindah (penyimpanan & algoritma hash berbeda). Akun dari `USERS` tetap jalan.
- Batasi percobaan login: Dashboard > Security > WAF > Rate limiting rules, path `/api/login`.
- Preset sendiri: edit `public/presets.json`.
