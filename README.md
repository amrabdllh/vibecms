# VibeCMS F&B Edition - Vercel + Supabase

Ini adalah varian deploy VibeCMS F&B Edition untuk:

- Vercel sebagai hosting Next.js.
- Supabase PostgreSQL sebagai database.
- Supabase Storage sebagai tempat upload gambar.
- NextAuth untuk login Admin, Owner, dan Kasir.
- Prisma sebagai ORM.

Versi SQLite/VPS lama tetap aman di folder/ZIP sebelumnya. Folder ini dibuat khusus agar lebih cocok untuk deployment serverless Vercel.

## Perubahan Utama

- `prisma/schema.prisma` memakai provider `postgresql`.
- Prisma runtime memakai `@prisma/adapter-pg` dan `pg`.
- Upload gambar di `/api/uploads` dikirim ke Supabase Storage.
- `.env.example` sudah memakai variable Supabase dan Vercel.
- Migrasi SQLite lama tidak dibawa karena tidak kompatibel dengan PostgreSQL.
- Setup awal database memakai `npm run setup:supabase`.

## Quick Start Local

```powershell
copy .env.example .env
npm install
npm run setup:supabase
npm run dev
```

Buka:

```text
http://localhost:3000
```

Login CMS:

```text
http://localhost:3000/login
```

Akun awal setelah seed:

```text
Admin: admin / password123
Owner: owner / password123
Kasir: kasir / password123
```

## Deploy

Ikuti panduan lengkap:

[PANDUAN_DEPLOY_VERCEL_SUPABASE.md](./PANDUAN_DEPLOY_VERCEL_SUPABASE.md)

## Script Penting

```json
{
  "dev": "next dev",
  "build": "next build",
  "vercel-build": "prisma generate && next build",
  "db:push": "prisma db push",
  "db:seed": "node prisma/seed.mjs",
  "setup:supabase": "npm run db:push && npm run db:seed"
}
```

## Environment Variable

Minimal:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
AUTH_SECRET="secret-panjang"
AUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST="true"
SUPABASE_URL="https://PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="service-role-key"
SUPABASE_STORAGE_BUCKET="vibecms-uploads"
```
