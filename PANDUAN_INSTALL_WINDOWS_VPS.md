# Panduan Install dan Deploy VibeCMS F&B Edition

> Catatan untuk folder `vibecms-fb-edition-vercel-supabase`: dokumen ini adalah arsip dari versi SQLite/VPS. Untuk deploy varian ini, gunakan `PANDUAN_DEPLOY_VERCEL_SUPABASE.md`.

Update: 8 Juni 2026

Dokumen ini menjelaskan langkah install VibeCMS F&B Edition dari file ZIP sampai berjalan normal di localhost Windows dan VPS. Project ini memakai Next.js, Prisma, SQLite, dan upload gambar lokal di folder `public/uploads`.

## 1. Ringkasan Project

VibeCMS F&B Edition terdiri dari:

- Landing page publik untuk pelanggan.
- CMS/dashboard untuk Admin, Owner, dan Kasir.
- Database SQLite supaya setup sederhana.
- Upload gambar lokal ke folder `public/uploads`.
- Export laporan ke file Excel/PDF.
- SEO metadata, sitemap, dan robots.
- Login activity, riwayat stok, transaksi, stok, menu, galeri, testimoni, banner, pesan pelanggan, dan pengaturan landing page.

URL penting setelah aplikasi berjalan:

- Landing page: `http://localhost:3000`
- Login CMS: `http://localhost:3000/login`
- Dashboard CMS: `http://localhost:3000/dashboard`

## 2. Kebutuhan Software

### Untuk Windows atau Localhost

Install software berikut:

- Windows 10/11 64-bit.
- Node.js LTS versi 22 atau 24.
- npm, biasanya otomatis ikut saat install Node.js.
- VS Code, opsional tapi disarankan untuk edit file.
- Browser, misalnya Chrome, Edge, atau Firefox.
- PowerShell atau Windows Terminal.
- Git, opsional. Tidak wajib jika project dijalankan dari ZIP.

SQLite tidak perlu diinstall terpisah karena project memakai SQLite lewat Prisma dan adapter Node.js.

Jika `npm install` gagal saat install package native SQLite, install tambahan berikut:

- Python 3.
- Microsoft Visual Studio Build Tools dengan workload "Desktop development with C++".

Biasanya tambahan ini tidak diperlukan jika Node.js dan npm berhasil mengambil prebuilt package.

### Untuk VPS

Disarankan memakai VPS Linux Ubuntu 22.04 LTS atau 24.04 LTS dengan:

- RAM minimal 1 GB, lebih nyaman 2 GB.
- Storage minimal 10 GB.
- Akses SSH.
- Domain opsional, tapi disarankan untuk production.
- Nginx sebagai reverse proxy.
- PM2 agar aplikasi tetap hidup di background.

Catatan penting: untuk project ini, VPS lebih cocok daripada platform serverless seperti Vercel karena SQLite dan upload lokal butuh filesystem yang persisten.

## 3. Isi ZIP Deploy

ZIP deploy project seharusnya berisi:

- Source code Next.js.
- Folder `src`.
- Folder `prisma`.
- Folder `public`.
- Folder `public/uploads`.
- File `package.json`.
- File `package-lock.json`.
- File `.env.example`.
- File konfigurasi seperti `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, dan `prisma.config.ts`.

ZIP deploy tidak perlu membawa:

- `node_modules`.
- `.next`.
- `.env`.
- File database development seperti `dev.db`.
- File log seperti `dev-3001.out.log` atau `dev-3001.err.log`.

File yang wajib dijaga saat aplikasi sudah dipakai:

- `.env`
- File database SQLite production, misalnya `production.db`.
- Folder `public/uploads`.

## 4. Install di Windows / Localhost dari ZIP

### Langkah 1 - Extract ZIP

Extract file ZIP ke folder yang mudah dicari, contoh:

```text
E:\Project\vibecms-fb-edition
```

Jangan jalankan dari dalam ZIP. Pastikan sudah di-extract menjadi folder biasa.

### Langkah 2 - Buka Terminal di Folder Project

Buka PowerShell, lalu masuk ke folder project:

```powershell
cd "E:\Project\vibecms-fb-edition"
```

Sesuaikan path dengan lokasi hasil extract di komputer Anda.

### Langkah 3 - Cek Node.js dan npm

Jalankan:

```powershell
node -v
npm -v
```

Jika muncul versi Node.js dan npm, berarti siap lanjut.

Contoh versi yang disarankan:

```text
Node.js 22.x atau 24.x
npm 10.x atau lebih baru
```

### Langkah 4 - Buat File Environment

Copy file `.env.example` menjadi `.env`:

```powershell
copy .env.example .env
```

Lalu buka `.env` di VS Code:

```powershell
code .env
```

Isi minimal:

```env
DATABASE_URL="file:./production.db"
AUTH_SECRET="ganti-dengan-secret-panjang-minimal-32-karakter"
AUTH_URL="http://localhost:3000"
```

Untuk membuat `AUTH_SECRET` yang aman, jalankan:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy hasilnya ke `AUTH_SECRET`.

Contoh:

```env
DATABASE_URL="file:./production.db"
AUTH_SECRET="hasil-random-panjang-dari-command-node"
AUTH_URL="http://localhost:3000"
```

### Langkah 5 - Install Dependency

Jalankan:

```powershell
npm install
```

Tunggu sampai selesai. Proses ini akan membuat folder `node_modules`.

### Langkah 6 - Pastikan Folder Upload Ada

Jalankan:

```powershell
New-Item -ItemType Directory -Force public\uploads
```

Folder ini dipakai untuk menyimpan gambar yang diupload dari CMS.

### Langkah 7 - Siapkan Database, Seed, dan Build

Cara paling ringkas:

```powershell
npm run deploy:prepare
```

Command ini menjalankan:

- `npm run prisma:generate`
- `npm run prisma:migrate`
- `npm run db:seed`
- `npm run build`

Jika ingin menjalankan satu per satu:

```powershell
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run build
```

Jika semua berhasil, database SQLite production akan siap dipakai dan build production akan dibuat.

### Langkah 8 - Jalankan Aplikasi Mode Production

Jalankan:

```powershell
npm run start
```

Buka browser:

```text
http://localhost:3000
```

Login CMS:

```text
http://localhost:3000/login
```

### Langkah 9 - Akun Login Awal

Setelah `npm run db:seed`, akun awal adalah:

```text
Admin: admin / password123
Owner: owner / password123
Kasir: kasir / password123
```

Segera ganti password setelah login pertama.

### Langkah 10 - Mode Development

Jika ingin menjalankan untuk development, gunakan:

```powershell
npm run dev
```

Lalu buka:

```text
http://localhost:3000
```

Mode development cocok untuk edit kode. Mode production cocok untuk simulasi deploy.

## 5. Install di Windows dari Source Folder, Bukan ZIP

Jika project sudah ada di komputer dan bukan dari ZIP:

```powershell
cd "E:\Semester 6\Implementasi Proyek TI\vibecms-fb-edition"
copy .env.example .env
npm install
New-Item -ItemType Directory -Force public\uploads
npm run deploy:prepare
npm run start
```

Buka:

```text
http://localhost:3000
```

## 6. Deploy ke VPS Ubuntu

Bagian ini memakai asumsi:

- VPS memakai Ubuntu 22.04/24.04.
- Anda punya akses SSH.
- Project diupload dalam bentuk ZIP.
- Aplikasi berjalan di port `3000`.
- Nginx dipakai sebagai reverse proxy.

### Langkah 1 - Login ke VPS

Dari komputer lokal:

```powershell
ssh username@IP_SERVER
```

Contoh:

```powershell
ssh root@123.123.123.123
```

### Langkah 2 - Update Server

Di VPS:

```bash
sudo apt update
sudo apt upgrade -y
```

### Langkah 3 - Install Package Dasar

```bash
sudo apt install -y curl unzip build-essential
```

### Langkah 4 - Install Node.js LTS

Contoh memakai Node.js 22 LTS:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

Cek versi:

```bash
node -v
npm -v
```

### Langkah 5 - Buat Folder Aplikasi

```bash
sudo mkdir -p /var/www
sudo chown -R $USER:$USER /var/www
```

### Langkah 6 - Upload ZIP ke VPS

Dari komputer lokal, jalankan:

```powershell
scp "vibecms-fb-edition-deploy-20260608.zip" username@IP_SERVER:/var/www/
```

Sesuaikan nama ZIP, username, dan IP server.

### Langkah 7 - Extract ZIP di VPS

Di VPS:

```bash
cd /var/www
unzip vibecms-fb-edition-deploy-20260608.zip
cd vibecms-fb-edition
```

Jika nama folder hasil extract berbeda, sesuaikan command `cd`.

### Langkah 8 - Buat File Environment Production

```bash
cp .env.example .env
nano .env
```

Jika belum memakai domain, isi:

```env
DATABASE_URL="file:./production.db"
AUTH_SECRET="isi-secret-panjang-minimal-32-karakter"
AUTH_URL="http://IP_SERVER:3000"
```

Jika sudah memakai domain, isi:

```env
DATABASE_URL="file:./production.db"
AUTH_SECRET="isi-secret-panjang-minimal-32-karakter"
AUTH_URL="https://domain-anda.com"
```

Buat secret dengan:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy hasilnya ke `AUTH_SECRET`.

### Langkah 9 - Install Dependency

```bash
npm install
```

### Langkah 10 - Pastikan Folder Upload Ada

```bash
mkdir -p public/uploads
```

### Langkah 11 - Siapkan Database dan Build

```bash
npm run deploy:prepare
```

Jika ingin manual:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run build
```

### Langkah 12 - Test Jalankan Aplikasi

```bash
npm run start
```

Buka:

```text
http://IP_SERVER:3000
```

Jika sudah bisa dibuka, stop proses dengan `Ctrl + C`, lalu lanjut ke PM2.

## 7. Menjalankan di VPS dengan PM2

Install PM2:

```bash
sudo npm install -g pm2
```

Jalankan aplikasi:

```bash
cd /var/www/vibecms-fb-edition
pm2 start npm --name vibecms-fb-edition -- start
pm2 save
```

Supaya PM2 otomatis hidup saat VPS restart:

```bash
pm2 startup systemd
```

Command tersebut akan menampilkan satu command tambahan. Copy dan jalankan command yang ditampilkan oleh PM2.

Cek status:

```bash
pm2 status
pm2 logs vibecms-fb-edition
```

Restart aplikasi:

```bash
pm2 restart vibecms-fb-edition
```

Stop aplikasi:

```bash
pm2 stop vibecms-fb-edition
```

## 8. Setting Nginx Reverse Proxy

Install Nginx:

```bash
sudo apt install -y nginx
```

Buat konfigurasi:

```bash
sudo nano /etc/nginx/sites-available/vibecms-fb-edition
```

Isi untuk domain:

```nginx
server {
    listen 80;
    server_name domain-anda.com www.domain-anda.com;

    client_max_body_size 20M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Aktifkan konfigurasi:

```bash
sudo ln -s /etc/nginx/sites-available/vibecms-fb-edition /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

Buka:

```text
http://domain-anda.com
```

Jika hanya memakai IP tanpa domain, bisa pakai:

```nginx
server {
    listen 80;
    server_name _;

    client_max_body_size 20M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 9. Pasang SSL HTTPS dengan Certbot

Jika sudah memakai domain:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d domain-anda.com -d www.domain-anda.com
```

Setelah SSL aktif, ubah `.env`:

```env
AUTH_URL="https://domain-anda.com"
```

Lalu restart aplikasi:

```bash
pm2 restart vibecms-fb-edition
```

## 10. Setting Firewall VPS

Jika memakai UFW:

```bash
sudo ufw allow OpenSSH
sudo ufw allow "Nginx Full"
sudo ufw enable
sudo ufw status
```

Jika testing langsung lewat port 3000 tanpa Nginx:

```bash
sudo ufw allow 3000
```

Untuk production dengan Nginx, port 3000 tidak perlu dibuka ke publik.

## 11. Backup Data Penting

Backup wajib sebelum update atau pindah server:

- `.env`
- Database SQLite production, misalnya `production.db`
- Folder `public/uploads`

Di Windows, cek lokasi database:

```powershell
Get-ChildItem -Recurse -Filter production.db
```

Di VPS, cek lokasi database:

```bash
find . -name "production.db"
```

Contoh backup di VPS:

```bash
cd /var/www/vibecms-fb-edition
mkdir -p ../backup-vibecms
cp .env ../backup-vibecms/.env
cp production.db ../backup-vibecms/production.db
cp -r public/uploads ../backup-vibecms/uploads
```

Jika database ternyata berada di folder lain sesuai `DATABASE_URL`, backup file database dari lokasi tersebut.

## 12. Update Project di VPS dari ZIP Baru

Urutan aman:

1. Backup `.env`, database, dan `public/uploads`.
2. Upload ZIP baru ke VPS.
3. Stop aplikasi lama.
4. Extract source baru.
5. Restore `.env`, database, dan `public/uploads`.
6. Jalankan install dan build ulang.
7. Restart PM2.

Contoh:

```bash
cd /var/www/vibecms-fb-edition
pm2 stop vibecms-fb-edition

mkdir -p /var/www/backup-vibecms
cp .env /var/www/backup-vibecms/.env
cp production.db /var/www/backup-vibecms/production.db
cp -r public/uploads /var/www/backup-vibecms/uploads
```

Setelah source baru siap:

```bash
cd /var/www/vibecms-fb-edition
cp /var/www/backup-vibecms/.env .env
cp /var/www/backup-vibecms/production.db production.db
rm -rf public/uploads
cp -r /var/www/backup-vibecms/uploads public/uploads

npm install
npm run deploy:prepare
pm2 restart vibecms-fb-edition
```

Catatan: command `rm -rf public/uploads` hanya dilakukan setelah backup benar-benar ada.

## 13. Perbedaan Localhost, VS Code, dan VPS

VS Code bukan tempat deploy. VS Code hanya editor untuk membuka dan mengubah project.

Localhost adalah mode menjalankan aplikasi di komputer sendiri, biasanya untuk testing:

```text
http://localhost:3000
```

VPS adalah server online agar aplikasi bisa diakses orang lain lewat IP atau domain:

```text
https://domain-anda.com
```

Alur yang disarankan:

1. Test di localhost Windows.
2. Pastikan login, CMS, upload gambar, transaksi, stok, export, dan landing page berjalan.
3. Deploy ZIP ke VPS.
4. Setting PM2, Nginx, domain, dan SSL.
5. Backup database dan upload secara rutin.

## 14. Checklist Setelah Install

Pastikan semua ini sudah berhasil:

- Landing page terbuka.
- Login CMS terbuka.
- Login Admin berhasil.
- Login Owner berhasil.
- Login Kasir berhasil.
- Dashboard tampil.
- Data menu tampil di CMS dan landing page.
- Tambah menu berhasil.
- Upload gambar menu berhasil.
- Galeri tampil di landing page.
- Testimoni tampil di landing page.
- Form testimoni tamu berhasil menyimpan data.
- Form hubungi kami berhasil menyimpan pesan.
- Transaksi pemasukan berhasil.
- Transaksi penjualan terhubung ke menu.
- Stok otomatis berkurang saat transaksi penjualan memakai stok.
- Riwayat stok bertambah.
- Export laporan Excel menghasilkan `.xlsx`.
- Export laporan PDF menghasilkan `.pdf`.
- Dark mode CMS berjalan.
- Notifikasi CMS bisa dibuka.
- Sitemap bisa dibuka di `/sitemap.xml`.
- Robots bisa dibuka di `/robots.txt`.

## 15. Troubleshooting

### Port 3000 Sudah Dipakai

Windows:

```powershell
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
```

Jalankan di port lain:

```powershell
npm run dev -- --port 3001
```

Untuk production:

```powershell
npm run start -- -p 3001
```

### `npm install` Error di SQLite atau better-sqlite3

Coba:

```powershell
node -v
npm -v
npm install
```

Jika masih error di Windows, install:

- Python 3.
- Visual Studio Build Tools.
- Workload "Desktop development with C++".

Lalu jalankan ulang:

```powershell
npm install
```

### Build Error Karena `.env`

Pastikan `.env` ada dan berisi:

```env
DATABASE_URL="file:./production.db"
AUTH_SECRET="secret-panjang"
AUTH_URL="http://localhost:3000"
```

Untuk VPS domain:

```env
AUTH_URL="https://domain-anda.com"
```

### Login Tidak Bisa

Pastikan seed sudah dijalankan:

```powershell
npm run db:seed
```

Login awal:

```text
admin / password123
owner / password123
kasir / password123
```

Jika memakai database lama, akun mungkin sudah pernah diganti passwordnya.

### Gambar Upload Hilang Setelah Deploy

Pastikan folder ini ikut dibackup dan direstore:

```text
public/uploads
```

Jangan hanya backup database, karena file gambar fisik berada di folder uploads.

### Error Permission SQLite di VPS

Pastikan folder project dimiliki user yang menjalankan Node.js:

```bash
sudo chown -R $USER:$USER /var/www/vibecms-fb-edition
```

Lalu restart:

```bash
pm2 restart vibecms-fb-edition
```

### Nginx 502 Bad Gateway

Cek aplikasi Next.js hidup:

```bash
pm2 status
pm2 logs vibecms-fb-edition
```

Cek port:

```bash
curl http://127.0.0.1:3000
```

Jika tidak ada response, restart aplikasi:

```bash
pm2 restart vibecms-fb-edition
```

### Perubahan `.env` Tidak Berpengaruh

Setelah ubah `.env`, restart aplikasi:

```bash
pm2 restart vibecms-fb-edition
```

Di localhost, stop terminal dengan `Ctrl + C`, lalu jalankan ulang:

```powershell
npm run start
```

## 16. Command Cepat

### Localhost Windows Production

```powershell
copy .env.example .env
npm install
New-Item -ItemType Directory -Force public\uploads
npm run deploy:prepare
npm run start
```

### Localhost Windows Development

```powershell
copy .env.example .env
npm install
New-Item -ItemType Directory -Force public\uploads
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev
```

### VPS Production

```bash
cp .env.example .env
npm install
mkdir -p public/uploads
npm run deploy:prepare
pm2 start npm --name vibecms-fb-edition -- start
pm2 save
```

## 17. Catatan Akhir

Untuk kebutuhan presentasi atau demo, cukup jalankan di localhost dengan `npm run dev` atau `npm run start`.

Untuk kebutuhan production, gunakan VPS dengan PM2, Nginx, domain, dan SSL. Karena project memakai SQLite dan upload lokal, jangan lupa backup database serta folder `public/uploads` secara rutin.
