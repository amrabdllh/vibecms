# Panduan Deploy VibeCMS F&B Edition ke Vercel + Supabase

Update: 10 Juni 2026

Dokumen ini khusus untuk varian `vibecms-fb-edition-vercel-supabase`.

Arsitektur final:

- Vercel: hosting Next.js, landing page, CMS, dan API routes.
- Supabase Postgres: database utama pengganti SQLite.
- Supabase Storage: penyimpanan gambar pengganti `public/uploads`.
- NextAuth tetap dipakai untuk login Admin, Owner, dan Kasir.
- Prisma tetap dipakai sebagai ORM.

## 1. Perbedaan dari Versi SQLite/VPS

| Bagian | Versi Lama | Versi Vercel + Supabase |
|---|---|---|
| Hosting | VPS / localhost | Vercel |
| Database | SQLite file lokal | Supabase PostgreSQL |
| Upload gambar | `public/uploads` | Supabase Storage |
| Prisma adapter | `@prisma/adapter-better-sqlite3` | `@prisma/adapter-pg` + `pg` |
| Setup database | Prisma migrate/db file | `prisma db push` ke Supabase |
| Backup gambar | Backup folder uploads | File tersimpan di Supabase Storage |

## 2. Yang Harus Disiapkan

- Akun GitHub.
- Akun Vercel.
- Akun Supabase.
- Node.js LTS 22 atau 24 di laptop.
- Project sudah berada di folder `vibecms-fb-edition-vercel-supabase`.

## 3. Buat Project Supabase

1. Login ke Supabase.
2. Buat project baru.
3. Simpan password database.
4. Tunggu project selesai dibuat.
5. Buka menu `Project Settings`.

Data yang nanti dibutuhkan:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- Connection string database

## 4. Buat Bucket Storage

1. Buka Supabase Dashboard.
2. Masuk ke `Storage`.
3. Buat bucket baru:

```text
vibecms-uploads
```

4. Jadikan bucket sebagai public bucket.

Kenapa public? Karena landing page dan CMS memakai URL gambar langsung seperti:

```text
https://PROJECT_REF.supabase.co/storage/v1/object/public/vibecms-uploads/uploads/file.jpg
```

Jika bucket private, gambar tidak akan tampil tanpa signed URL.

## 5. Ambil Environment Variable Supabase

### Supabase URL

Ambil dari:

```text
Project Settings -> API -> Project URL
```

Contoh:

```env
SUPABASE_URL="https://abcdefghijk.supabase.co"
```

### Service Role Key

Ambil dari:

```text
Project Settings -> API -> service_role key
```

Isi:

```env
SUPABASE_SERVICE_ROLE_KEY="isi-service-role-key"
```

Catatan penting:

- Jangan taruh service role key di frontend/client component.
- Key ini hanya dipakai di backend route `/api/uploads`.
- Jangan commit `.env` ke GitHub.

## 6. Ambil Connection String Database

Buka:

```text
Project Settings -> Database -> Connection string
```

Untuk Vercel/serverless, gunakan pooler.

Contoh isi `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
```

Penjelasan:

- `DATABASE_URL`: dipakai aplikasi saat berjalan di Vercel.
- `DIRECT_URL`: dipakai Prisma CLI saat `db:push` dari laptop.

Jika direct connection tidak bisa karena IPv6/provider jaringan, gunakan Supavisor session pooler untuk `DIRECT_URL`.

## 7. Buat File `.env` Lokal

Di folder project:

```powershell
cd "E:\Semester 6\Implementasi Proyek TI\vibecms-fb-edition-vercel-supabase"
copy .env.example .env
```

Isi `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"

AUTH_SECRET="secret-panjang-minimal-32-karakter"
AUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST="true"

SUPABASE_URL="https://PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="isi-service-role-key"
SUPABASE_STORAGE_BUCKET="vibecms-uploads"
```

Buat `AUTH_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 8. Install Dependency

```powershell
npm install
```

Project varian ini memakai dependency tambahan:

- `@prisma/adapter-pg`
- `pg`
- `@types/pg`

## 9. Setup Database Supabase

Jalankan:

```powershell
npm run setup:supabase
```

Command ini menjalankan:

- `npm run db:push`
- `npm run db:seed`

Hasilnya:

- Tabel dibuat di Supabase Postgres.
- Data awal masuk ke database.
- Akun login awal tersedia.

## 10. Akun Login Awal

```text
Admin: admin / password123
Owner: owner / password123
Kasir: kasir / password123
```

Segera ganti password setelah deploy.

## 11. Test di Localhost

Jalankan:

```powershell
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

Test sebelum deploy:

- Landing page tampil.
- Login Admin berhasil.
- Menu CMS tampil.
- Upload gambar menu berhasil ke Supabase Storage.
- Gambar tampil di CMS dan landing page.
- Transaksi bisa dibuat.
- Stok berkurang otomatis jika transaksi memakai stok.
- Export laporan `.xlsx` dan `.pdf` berhasil.

## 12. Push ke GitHub

Vercel paling mudah deploy dari GitHub.

Pastikan `.env` tidak ikut commit.

```powershell
git init
git add .
git commit -m "Prepare VibeCMS for Vercel Supabase"
git branch -M main
git remote add origin https://github.com/username/repo-name.git
git push -u origin main
```

Jika repo sudah ada, cukup commit dan push seperti biasa.

## 13. Deploy ke Vercel

1. Login ke Vercel.
2. Klik `Add New Project`.
3. Import repo GitHub.
4. Framework preset: Next.js.
5. Build command:

```text
npm run vercel-build
```

6. Install command:

```text
npm install
```

7. Output directory biarkan default.

## 14. Isi Environment Variable di Vercel

Masuk ke:

```text
Project Settings -> Environment Variables
```

Tambahkan:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
AUTH_SECRET="secret-yang-sama-atau-baru"
AUTH_URL="https://domain-vercel-kamu.vercel.app"
AUTH_TRUST_HOST="true"
SUPABASE_URL="https://PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="isi-service-role-key"
SUPABASE_STORAGE_BUCKET="vibecms-uploads"
```

Jika sudah memakai custom domain:

```env
AUTH_URL="https://domain-anda.com"
```

Setelah mengubah env di Vercel, lakukan redeploy.

## 15. Setelah Deploy

Buka:

```text
https://domain-vercel-kamu.vercel.app
```

Login:

```text
https://domain-vercel-kamu.vercel.app/login
```

Checklist:

- Landing page tampil.
- Login CMS berhasil.
- Dashboard tampil.
- Data seed muncul.
- Upload gambar berhasil.
- Gambar dari Supabase Storage tampil.
- Form kontak publik berhasil.
- Form testimoni publik berhasil.
- Transaksi dan stok berjalan.
- Export laporan berhasil.
- `/sitemap.xml` bisa dibuka.
- `/robots.txt` bisa dibuka.

## 16. Update Database Setelah Ada Perubahan Schema

Jika nanti schema Prisma berubah, jalankan dari laptop:

```powershell
npm run db:push
```

Lalu redeploy Vercel.

Untuk project kuliah/demo, `db:push` cukup sederhana. Untuk production yang lebih serius, gunakan migration PostgreSQL formal.

## 17. Troubleshooting

### Prisma Tidak Bisa Connect

Cek:

- `DATABASE_URL` benar.
- `DIRECT_URL` benar.
- Password database tidak salah.
- Connection string sudah URL encoded jika password mengandung simbol.

### Gambar Upload Gagal

Cek:

- `SUPABASE_URL` benar.
- `SUPABASE_SERVICE_ROLE_KEY` benar.
- Bucket `vibecms-uploads` sudah dibuat.
- Bucket public.
- Ukuran file maksimal 5 MB.
- Format gambar JPG, PNG, WEBP, atau GIF.

### Gambar Upload Berhasil Tapi Tidak Tampil

Cek:

- Bucket harus public.
- URL gambar tersimpan di database.
- Domain Supabase bisa diakses dari browser.

### Login Gagal di Vercel

Cek:

- `AUTH_SECRET` sudah diisi.
- `AUTH_URL` sama dengan domain Vercel/custom domain.
- Akun sudah di-seed ke database Supabase.

### Vercel Build Gagal Karena Prisma

Cek:

- Environment variable tersedia untuk Production.
- `DATABASE_URL` sudah diisi di Vercel.
- Script build memakai:

```text
npm run vercel-build
```

## 18. Catatan Keamanan

- Jangan expose `SUPABASE_SERVICE_ROLE_KEY` di client.
- Jangan commit `.env`.
- Ganti password default setelah deploy.
- Gunakan role Admin hanya untuk pengelolaan akun.
- Untuk production jangka panjang, pertimbangkan Supabase RLS dan audit akses lebih detail.

## 19. Ringkasan Command Lokal

```powershell
copy .env.example .env
npm install
npm run setup:supabase
npm run dev
```

## 20. Ringkasan Env Vercel

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
AUTH_SECRET="secret-panjang"
AUTH_URL="https://domain-vercel-kamu.vercel.app"
AUTH_TRUST_HOST="true"
SUPABASE_URL="https://PROJECT_REF.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="service-role-key"
SUPABASE_STORAGE_BUCKET="vibecms-uploads"
```
