# Deployment

Folder ini adalah varian **Vercel + Supabase**.

Gunakan panduan utama:

[PANDUAN_DEPLOY_VERCEL_SUPABASE.md](./PANDUAN_DEPLOY_VERCEL_SUPABASE.md)

Ringkasan:

- Vercel menjalankan Next.js app.
- Supabase Postgres menyimpan data.
- Supabase Storage menyimpan gambar upload.
- Prisma setup awal dijalankan dari lokal dengan `npm run setup:supabase`.
- Vercel build command: `npm run vercel-build`.

Jangan gunakan panduan SQLite/VPS lama untuk folder ini.
