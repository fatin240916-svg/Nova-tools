# NovaTools (versi Cloudflare Pages)

Frontend: Vite (hasil build di `dist`). Backend: Pages Functions di `functions/api/*`.
Data akun daftar & profil disimpan di Cloudflare KV (binding `NOVA_DB`).

## Deploy (sekali setup)
    npm install
    npx wrangler login
    npx wrangler kv namespace create NOVA_DB     # salin "id" -> tempel di wrangler.toml
    npx wrangler pages project create nova-tools --production-branch main
    npx wrangler pages secret put AUTH_SECRET --project-name nova-tools   # teks acak >= 16 karakter
    npx wrangler pages secret put USERS --project-name nova-tools         # admin:pass,teman:pass2
    npx wrangler pages secret put RAPIDAPI_KEY --project-name nova-tools  # opsional
    npm run deploy

Deploy berikutnya cukup `npm run deploy`.

## Tes lokal
    cp .dev.vars.example .dev.vars   # edit isinya
    npm run cf:dev

## Catatan
- Drag-drop folder di dashboard Cloudflare TIDAK memproses `functions/`; pakai wrangler (di atas) atau Git.
- Akun yang dulu mendaftar di versi Netlify tidak ikut pindah (penyimpanan & algoritma hash berbeda). Akun dari `USERS` tetap jalan.
- Batasi percobaan login: Dashboard > Security > WAF > Rate limiting rules, path `/api/login`.
- Preset sendiri: edit `public/presets.json`.
