# NovaTools (versi Netlify)

## Deploy
1. Upload isi folder ini ke repo GitHub.
2. app.netlify.com > Add new site > Import an existing project > pilih repo > Deploy.
3. Site configuration > Environment variables: isi USERS, AUTH_SECRET, (opsional) ANTHROPIC_API_KEY dan AI_MODEL.
4. Deploys > Trigger deploy > Deploy site.

## Jalankan di komputer
    npm install
    npx netlify dev

## Preset sendiri
Edit public/presets.json, bagian "koleksi": { "fmt": "5MB", "url": "https://..." }
