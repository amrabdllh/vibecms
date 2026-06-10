from __future__ import annotations

from pathlib import Path
import zipfile

from create_presentation import (
    COLORS,
    WORKSPACE_DIR,
    Slide,
    app_props,
    content_types,
    core_props,
    emu,
    fit_image,
    layout_xml,
    master_xml,
    presentation_xml,
    rels_xml,
    theme_xml,
)


OUTPUT = WORKSPACE_DIR / "VibeCMS_FnB_Project_Presentation_Lengkap_20260608.pptx"


def title(slide: Slide, eyebrow: str, heading: str, sub: str | None = None) -> None:
    slide.text(emu(0.65), emu(0.55), emu(6.5), emu(0.34), [eyebrow], size=12, color=COLORS["orange"], bold=True)
    slide.text(emu(0.65), emu(1.02), emu(10.8), emu(0.84), [heading], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    if sub:
        slide.text(emu(0.68), emu(1.82), emu(10.6), emu(0.46), [sub], size=15, color=COLORS["muted"])


def light_title(slide: Slide, eyebrow: str, heading: str, sub: str | None = None) -> None:
    slide.rect(emu(0), emu(0), emu(13.34), emu(0.95), COLORS["navy"], radius=False)
    slide.text(emu(0.65), emu(0.31), emu(6.5), emu(0.28), [eyebrow], size=11, color=COLORS["orange"], bold=True)
    slide.text(emu(0.65), emu(1.25), emu(10.9), emu(0.74), [heading], size=30, color=COLORS["navy"], bold=True, font="Aptos Display")
    if sub:
        slide.text(emu(0.68), emu(1.95), emu(10.7), emu(0.38), [sub], size=13, color=COLORS["slate"])


def card(slide: Slide, x: float, y: float, w: float, h: float, head: str, body: list[str], fill: str = "navy2") -> None:
    slide.rect(emu(x), emu(y), emu(w), emu(h), COLORS[fill], border="26324A")
    slide.text(emu(x + 0.18), emu(y + 0.18), emu(w - 0.36), emu(0.3), [head], size=14, color=COLORS["white"], bold=True)
    slide.text(emu(x + 0.18), emu(y + 0.58), emu(w - 0.36), emu(h - 0.68), body, size=10, color=COLORS["muted"], spacing=35)


def light_card(slide: Slide, x: float, y: float, w: float, h: float, head: str, body: list[str]) -> None:
    slide.rect(emu(x), emu(y), emu(w), emu(h), COLORS["white"], border="E2E8F0")
    slide.text(emu(x + 0.18), emu(y + 0.17), emu(w - 0.36), emu(0.28), [head], size=14, color=COLORS["navy"], bold=True)
    slide.text(emu(x + 0.18), emu(y + 0.58), emu(w - 0.36), emu(h - 0.65), body, size=10, color=COLORS["slate"], spacing=35)


def bullet_block(slide: Slide, x: float, y: float, w: float, lines: list[str], color: str = "muted", size: int = 15) -> None:
    slide.text(emu(x), emu(y), emu(w), emu(4.6), [f"- {line}" for line in lines], size=size, color=COLORS[color], spacing=55)


def add_picture(slide: Slide, images: dict[int, Path], path: Path, x: float, y: float, w: float, h: float) -> None:
    if not path.exists():
        return
    media_id = len(images) + 1
    images[media_id] = path
    px, py, pw, ph = fit_image(path, emu(x), emu(y), emu(w), emu(h))
    slide.picture(media_id, f"rId{len(slide.rels) + 2}", path.name, px, py, pw, ph)


def closing_footer(slide: Slide, number: int) -> None:
    slide.footer(number)


def build_slides() -> tuple[list[Slide], dict[int, Path]]:
    slides: list[Slide] = []
    images: dict[int, Path] = {}
    landing_image = WORKSPACE_DIR / "File" / "UI_Landing_Page_pages-to-jpg-0001.jpg"
    class_diagram = WORKSPACE_DIR / "File" / "Implementasi Proyek TI-Class Diagram.png"

    s = Slide(COLORS["navy"])
    s.rect(emu(-0.28), emu(-0.28), emu(4.0), emu(3.0), COLORS["orange"], opacity=17000)
    s.rect(emu(9.6), emu(4.75), emu(4.6), emu(2.5), COLORS["orange"], opacity=15000)
    s.text(emu(0.78), emu(0.75), emu(3.8), emu(0.34), ["VibeCMS"], size=18, color=COLORS["white"], bold=True)
    s.text(emu(0.78), emu(1.82), emu(3.8), emu(0.28), ["PRESENTASI PROJEK"], size=11, color=COLORS["orange"], bold=True)
    s.rich_text(
        emu(0.75),
        emu(2.2),
        emu(8.8),
        emu(1.55),
        [("VibeCMS: ", COLORS["white"], True), ("F&B Edition", COLORS["orange"], True)],
        size=54,
    )
    s.text(
        emu(0.78),
        emu(3.78),
        emu(7.4),
        emu(0.8),
        ["Landing page dan CMS terintegrasi untuk promosi digital, transaksi, stok, laporan, dan operasional F&B."],
        size=18,
        color=COLORS["muted"],
    )
    s.rect(emu(0.78), emu(5.28), emu(2.0), emu(0.44), COLORS["white"])
    s.text(emu(0.93), emu(5.4), emu(1.7), emu(0.2), ["Next.js 16"], size=10, color=COLORS["navy"], bold=True)
    s.rect(emu(3.0), emu(5.28), emu(1.55), emu(0.44), COLORS["white"])
    s.text(emu(3.16), emu(5.4), emu(1.2), emu(0.2), ["SQLite"], size=10, color=COLORS["navy"], bold=True)
    s.rect(emu(4.78), emu(5.28), emu(2.15), emu(0.44), COLORS["white"])
    s.text(emu(4.94), emu(5.4), emu(1.85), emu(0.2), ["Deploy Ready"], size=10, color=COLORS["navy"], bold=True)
    s.text(emu(0.78), emu(6.75), emu(6.0), emu(0.25), ["Implementasi Proyek TI | 2026"], size=10, color=COLORS["muted"])
    slides.append(s)

    s = Slide()
    title(s, "01 | Agenda", "Alur Presentasi", "Urutan pembahasan dari masalah sampai deployment.")
    items = [
        ("1", "Latar belakang dan tujuan"),
        ("2", "Scope sistem dan aktor"),
        ("3", "Fitur landing page dan CMS"),
        ("4", "Arsitektur FE + BE + DB"),
        ("5", "Fitur baru dari audit SRS"),
        ("6", "Deployment, demo flow, dan penutup"),
    ]
    for idx, (num, text) in enumerate(items):
        y = 2.55 + idx * 0.55
        s.rect(emu(1.0), emu(y), emu(0.38), emu(0.38), COLORS["orange"])
        s.text(emu(1.13), emu(y + 0.09), emu(0.14), emu(0.15), [num], size=8, color=COLORS["white"], bold=True, align="c")
        s.text(emu(1.62), emu(y + 0.03), emu(8.5), emu(0.22), [text], size=17, color=COLORS["white"], bold=True)
    closing_footer(s, 2)
    slides.append(s)

    s = Slide()
    title(s, "02 | Latar Belakang", "Masalah UMKM F&B yang Diangkat")
    card(s, 0.75, 2.25, 3.75, 2.6, "Promosi belum optimal", ["Website resmi belum ada.", "Media sosial tidak cukup untuk menampilkan semua informasi.", "CTA pemesanan belum terpusat."])
    card(s, 4.82, 2.25, 3.75, 2.6, "Pencatatan manual", ["Transaksi rawan salah input.", "Laporan harian/bulanan tidak otomatis.", "Data stok sulit dipantau real-time."])
    card(s, 8.9, 2.25, 3.75, 2.6, "Konten sulit diperbarui", ["Menu, promo, galeri, dan testimoni butuh CMS.", "Owner tidak ingin selalu bergantung developer."])
    s.rect(emu(0.75), emu(5.38), emu(11.9), emu(0.62), COLORS["orange"])
    s.text(emu(1.0), emu(5.57), emu(11.35), emu(0.22), ["VibeCMS menyatukan promosi digital dan operasional bisnis dalam satu aplikasi."], size=13, color=COLORS["white"], bold=True, align="c")
    closing_footer(s, 3)
    slides.append(s)

    s = Slide()
    title(s, "03 | Tujuan Projek", "Target Utama VibeCMS F&B Edition")
    bullet_block(s, 0.9, 2.32, 11.3, [
        "Membangun landing page modern, responsif, dan siap dipakai untuk promosi produk F&B.",
        "Menyediakan CMS agar owner/admin dapat mengelola konten tanpa edit kode.",
        "Menyediakan pencatatan pemasukan, pengeluaran, stok, dan laporan bisnis.",
        "Menyinkronkan data CMS dengan landing page secara otomatis.",
        "Menyiapkan paket deploy sederhana berbasis SQLite dan ZIP.",
    ], size=17)
    closing_footer(s, 4)
    slides.append(s)

    s = Slide()
    title(s, "04 | Scope Sistem", "Dua Area Utama: Publik dan CMS")
    card(s, 0.82, 2.05, 5.55, 3.35, "Landing Page Publik", ["Beranda, Tentang Kami, Menu, Galeri, Testimoni, Lokasi, Hubungi Kami.", "CTA WhatsApp untuk pemesanan.", "Form kontak dan form testimoni untuk tamu.", "Dark mode dan responsive layout."])
    card(s, 6.98, 2.05, 5.55, 3.35, "CMS / Dashboard", ["Login multi-role Admin, Owner, Kasir.", "CRUD konten promosi dan pengaturan landing.", "Transaksi, stok, riwayat, laporan, export.", "Upload gambar lokal dan URL eksternal."])
    closing_footer(s, 5)
    slides.append(s)

    s = Slide()
    title(s, "05 | Aktor dan Hak Akses", "Role Dibuat Lebih Ketat")
    card(s, 0.78, 2.05, 3.75, 3.2, "Admin", ["Akses penuh.", "Kelola akun pengguna.", "Melihat aktivitas login.", "Bisa mengakses semua modul."])
    card(s, 4.83, 2.05, 3.75, 3.2, "Owner", ["Kelola konten promosi.", "Laporan dan dashboard bisnis.", "Pesan masuk dan pengaturan landing.", "Tidak mengelola akun admin."])
    card(s, 8.88, 2.05, 3.75, 3.2, "Kasir", ["Catat transaksi.", "Melihat riwayat transaksi sendiri.", "Kelola stok operasional.", "Tidak bisa CRUD konten promosi."])
    closing_footer(s, 6)
    slides.append(s)

    s = Slide(COLORS["light"])
    light_title(s, "06 | Landing Page", "Tampilan Publik yang Modern", "Desain disesuaikan dari UI landing page dan sudah responsive.")
    light_card(s, 0.75, 2.45, 4.25, 3.55, "Fitur Landing", ["Sticky header + active section.", "Slider menu, galeri, dan testimoni.", "Dark mode.", "Kontak WhatsApp.", "Form Hubungi Kami dan Testimoni."])
    s.rect(emu(5.28), emu(2.2), emu(7.15), emu(4.35), COLORS["white"], border="CBD5E1")
    add_picture(s, images, landing_image, 5.42, 2.34, 6.86, 4.05)
    s.text(emu(0.72), emu(6.74), emu(5.0), emu(0.22), ["VibeCMS F&B Edition | 2026"], size=8, color=COLORS["slate"])
    s.text(emu(12.0), emu(6.74), emu(0.72), emu(0.22), ["07"], size=8, color=COLORS["slate"], align="r")
    slides.append(s)

    s = Slide()
    title(s, "07 | Fitur CMS", "Modul yang Sudah Tersedia")
    features = [
        ("Dashboard", "Grafik dan ringkasan bisnis."),
        ("Menu", "CRUD menu, harga, deskripsi, gambar."),
        ("Galeri", "Foto/video untuk landing page."),
        ("Banner", "Promo aktif untuk hero."),
        ("Testimoni", "Moderasi review pelanggan."),
        ("Pesan", "Kelola pesan dari form publik."),
        ("Stok", "Stok rendah, riwayat, tambah/kurang."),
        ("Laporan", "Harian, mingguan, bulanan, custom."),
    ]
    for idx, (head, body) in enumerate(features):
        col = idx % 4
        row = idx // 4
        card(s, 0.72 + col * 3.08, 2.08 + row * 1.68, 2.78, 1.28, head, [body])
    closing_footer(s, 8)
    slides.append(s)

    s = Slide()
    title(s, "08 | Arsitektur", "Frontend, Backend, dan Database Sinkron")
    stages = [
        ("Landing Page", "Next.js pages\nServer rendered"),
        ("CMS Dashboard", "Client forms\nRole based UI"),
        ("API Routes", "CRUD\nUpload\nExport"),
        ("Prisma ORM", "Schema\nMigrations"),
        ("SQLite", "Data bisnis\nSingle file DB"),
    ]
    for idx, (head, body) in enumerate(stages):
        x = 0.62 + idx * 2.52
        s.rect(emu(x), emu(2.6), emu(2.05), emu(1.42), COLORS["navy2"], border="334155")
        s.text(emu(x + 0.12), emu(2.85), emu(1.8), emu(0.24), [head], size=12, color=COLORS["white"], bold=True, align="c")
        s.text(emu(x + 0.14), emu(3.22), emu(1.78), emu(0.5), body.split("\n"), size=9, color=COLORS["muted"], align="c")
        if idx < len(stages) - 1:
            s.rect(emu(x + 2.12), emu(3.25), emu(0.3), emu(0.07), COLORS["orange"], radius=False)
    card(s, 1.2, 4.8, 4.0, 1.05, "public/uploads", ["Storage gambar lokal dari CMS."])
    card(s, 7.75, 4.8, 4.0, 1.05, "NextAuth", ["Autentikasi credentials + role session."])
    closing_footer(s, 9)
    slides.append(s)

    s = Slide(COLORS["light"])
    light_title(s, "09 | Database", "Model Data Utama", "SQLite dipakai supaya deployment sederhana dan mudah dibackup.")
    if class_diagram.exists():
        s.rect(emu(0.75), emu(2.25), emu(6.0), emu(4.05), COLORS["white"], border="CBD5E1")
        add_picture(s, images, class_diagram, 0.95, 2.45, 5.6, 3.65)
    light_card(s, 7.05, 2.25, 5.45, 4.05, "Entity Penting", ["User, UserSetting, LoginActivity.", "Menu, MenuImage, Galeri, BannerPromo.", "Testimoni, ContactMessage, SiteSetting.", "Transaksi, Stok, StokHistory.", "Relasi transaksi ke menu dan stok."])
    s.text(emu(0.72), emu(6.74), emu(5.0), emu(0.22), ["VibeCMS F&B Edition | 2026"], size=8, color=COLORS["slate"])
    s.text(emu(12.0), emu(6.74), emu(0.72), emu(0.22), ["10"], size=8, color=COLORS["slate"], align="r")
    slides.append(s)

    s = Slide()
    title(s, "10 | Sinkronisasi Data", "Data CMS Langsung Mengisi Landing Page")
    mappings = [
        ("Menu CMS", "Section Menu + hero fallback"),
        ("Banner Promo", "Hero card promo aktif"),
        ("Galeri", "Slider Galeri"),
        ("Testimoni", "Slider Review"),
        ("Pengaturan Landing", "Brand, kontak, alamat, sosial media"),
        ("Form Publik", "Pesan masuk dan testimoni tamu"),
    ]
    for idx, (left, right) in enumerate(mappings):
        y = 2.15 + idx * 0.62
        s.rect(emu(1.0), emu(y), emu(3.6), emu(0.42), COLORS["navy2"], border="26324A")
        s.text(emu(1.18), emu(y + 0.12), emu(3.15), emu(0.16), [left], size=10, color=COLORS["white"], bold=True)
        s.rect(emu(4.86), emu(y + 0.17), emu(0.72), emu(0.07), COLORS["orange"], radius=False)
        s.rect(emu(5.85), emu(y), emu(5.8), emu(0.42), COLORS["navy3"], border="26324A")
        s.text(emu(6.05), emu(y + 0.12), emu(5.3), emu(0.16), [right], size=10, color=COLORS["muted"])
    closing_footer(s, 11)
    slides.append(s)

    s = Slide()
    title(s, "11 | Upload Gambar", "Bisa URL atau Upload Lokal")
    card(s, 0.82, 2.1, 3.65, 3.0, "CMS Image Field", ["Menu: gambar utama.", "Galeri: foto/video.", "Banner: gambar promo.", "Testimoni: foto pelanggan."])
    card(s, 4.86, 2.1, 3.65, 3.0, "API Upload", ["Endpoint /api/uploads.", "Wajib login.", "Format JPG, PNG, WEBP, GIF.", "Batas 5 MB."])
    card(s, 8.9, 2.1, 3.65, 3.0, "Storage", ["File masuk public/uploads.", "Database menyimpan path /uploads/...", "Tetap bisa input URL eksternal."])
    s.rect(emu(0.82), emu(5.55), emu(11.72), emu(0.52), COLORS["orange"])
    s.text(emu(1.0), emu(5.71), emu(11.3), emu(0.18), ["Cocok untuk VPS/server Node dengan filesystem permanen."], size=12, color=COLORS["white"], bold=True, align="c")
    closing_footer(s, 12)
    slides.append(s)

    s = Slide()
    title(s, "12 | Transaksi dan Stok Otomatis", "Penjualan Bisa Mengurangi Stok")
    card(s, 0.82, 2.12, 3.65, 3.25, "Input Transaksi", ["Pilih tipe pemasukan/pengeluaran.", "Pemasukan bisa pilih menu.", "Jumlah rupiah otomatis dari harga x qty."])
    card(s, 4.86, 2.12, 3.65, 3.25, "Stok Keluar", ["Pilih stok yang dikurangi.", "Masukkan jumlah stok keluar.", "Sistem menolak jika stok kurang."])
    card(s, 8.9, 2.12, 3.65, 3.25, "Audit", ["Riwayat stok dibuat otomatis.", "Delete transaksi mengembalikan stok.", "Kasir hanya melihat riwayat sendiri."])
    closing_footer(s, 13)
    slides.append(s)

    s = Slide()
    title(s, "13 | Login Activity dan Security", "Monitoring Login Otomatis")
    bullet_block(s, 0.9, 2.25, 11.3, [
        "Password disimpan dalam bentuk hash bcrypt.",
        "Login success dan failed dicatat ke LoginActivity.",
        "Admin bisa melihat aktivitas login terbaru di halaman Kelola Akun.",
        "Middleware membatasi halaman dan API sesuai role.",
        "Route publik hanya landing page, auth, public API, dan file uploads.",
    ], size=16)
    closing_footer(s, 14)
    slides.append(s)

    s = Slide()
    title(s, "14 | Laporan dan Export", "Laporan Tidak Lagi Hanya Tampilan")
    card(s, 0.82, 2.15, 3.65, 3.0, "Periode", ["Harian.", "Mingguan.", "Bulanan.", "Custom range."])
    card(s, 4.86, 2.15, 3.65, 3.0, "Visualisasi", ["Grafik pemasukan dan pengeluaran.", "Grafik laba/rugi.", "Detail transaksi."])
    card(s, 8.9, 2.15, 3.65, 3.0, "Export", ["File .xlsx asli.", "File .pdf asli.", "Endpoint /api/laporan/export."])
    closing_footer(s, 15)
    slides.append(s)

    s = Slide()
    title(s, "15 | SEO dan Akses Publik", "Landing Page Lebih Siap Online")
    bullet_block(s, 0.9, 2.25, 11.1, [
        "Metadata utama sudah diganti dari default Next.js ke VibeCMS F&B Edition.",
        "HTML language sudah memakai id untuk bahasa Indonesia.",
        "Open Graph metadata disiapkan untuk preview link.",
        "robots.txt menutup dashboard dan API dari crawler.",
        "sitemap.xml dibuat untuk halaman publik utama.",
    ], size=16)
    closing_footer(s, 16)
    slides.append(s)

    s = Slide(COLORS["light"])
    light_title(s, "16 | Perbandingan dengan SRS", "Yang Sesuai dan Yang Berubah", "Implementasi mengikuti core SRS, dengan penyesuaian deploy dan kebutuhan terbaru.")
    light_card(s, 0.75, 2.25, 3.75, 3.45, "Sesuai SRS", ["Landing page + CMS.", "Multi-role login.", "CRUD konten promosi.", "Transaksi, stok, laporan.", "Dashboard visual.", "WhatsApp CTA."])
    light_card(s, 4.85, 2.25, 3.75, 3.45, "Perubahan", ["MySQL -> SQLite.", "UploadThing -> upload lokal.", "Vercel/Railway -> lebih cocok VPS.", "Tambah dark mode dan slider.", "Tambah form publik."])
    light_card(s, 8.95, 2.25, 3.75, 3.45, "Peningkatan", ["Role access diperketat.", "Login activity otomatis.", "Riwayat stok.", "Transaksi terkait menu/stok.", "Export file asli."])
    s.text(emu(0.72), emu(6.74), emu(5.0), emu(0.22), ["VibeCMS F&B Edition | 2026"], size=8, color=COLORS["slate"])
    s.text(emu(12.0), emu(6.74), emu(0.72), emu(0.22), ["17"], size=8, color=COLORS["slate"], align="r")
    slides.append(s)

    s = Slide()
    title(s, "17 | Deployment", "Paket ZIP Siap Extract")
    card(s, 0.82, 2.1, 3.65, 3.1, "Isi ZIP", ["Source code.", "package-lock.json.", "Prisma migrations.", ".env.example.", "DEPLOYMENT.md.", "public/uploads."])
    card(s, 4.86, 2.1, 3.65, 3.1, "Tidak Ikut ZIP", ["node_modules.", ".next.", ".env.", "dev.db.", "file log/cache.", "data development lokal."])
    card(s, 8.9, 2.1, 3.65, 3.1, "Command", ["npm install", "npm run deploy:prepare", "npm run start", "Login awal: admin/password123"])
    s.rect(emu(0.82), emu(5.68), emu(11.72), emu(0.48), COLORS["orange"])
    s.text(emu(1.0), emu(5.82), emu(11.3), emu(0.16), ["Rekomendasi deploy: VPS Ubuntu karena SQLite dan upload lokal butuh storage permanen."], size=11, color=COLORS["white"], bold=True, align="c")
    closing_footer(s, 18)
    slides.append(s)

    s = Slide(COLORS["light"])
    light_title(s, "18 | Demo Flow", "Alur Demo yang Disarankan")
    steps = [
        ("1", "Buka landing page dan tunjukkan section utama."),
        ("2", "Login Admin dan buka dashboard."),
        ("3", "Tambah menu/banner/galeri dengan upload gambar lokal."),
        ("4", "Refresh landing page untuk melihat sinkronisasi."),
        ("5", "Login Kasir, catat transaksi dengan menu dan stok keluar."),
        ("6", "Cek riwayat stok, laporan, dan export .xlsx/.pdf."),
    ]
    for idx, (num, text) in enumerate(steps):
        y = 2.25 + idx * 0.62
        s.rect(emu(0.85), emu(y), emu(0.42), emu(0.42), COLORS["orange"])
        s.text(emu(0.99), emu(y + 0.1), emu(0.14), emu(0.14), [num], size=8, color=COLORS["white"], bold=True, align="c")
        s.text(emu(1.5), emu(y + 0.08), emu(10.5), emu(0.2), [text], size=15, color=COLORS["navy"], bold=True)
    s.text(emu(0.72), emu(6.74), emu(5.0), emu(0.22), ["VibeCMS F&B Edition | 2026"], size=8, color=COLORS["slate"])
    s.text(emu(12.0), emu(6.74), emu(0.72), emu(0.22), ["19"], size=8, color=COLORS["slate"], align="r")
    slides.append(s)

    s = Slide()
    title(s, "19 | Hasil Verifikasi", "Project Sudah Dicek Sebelum Deploy")
    bullet_block(s, 0.9, 2.25, 11.3, [
        "Prisma generate berhasil.",
        "Prisma migrate berhasil untuk SQLite.",
        "npm run lint berhasil dengan 0 error.",
        "npm run build berhasil dan route baru terdeteksi.",
        "ZIP deploy terbaru sudah dibuat dan diverifikasi isinya.",
    ], size=17)
    closing_footer(s, 20)
    slides.append(s)

    s = Slide()
    title(s, "20 | Pengembangan Lanjutan", "Ide Improvement Setelah MVP")
    card(s, 0.82, 2.05, 3.65, 3.2, "Stok Resep", ["Mapping bahan per menu.", "Stok otomatis lebih presisi.", "Contoh: 1 kebab mengurangi tortilla, daging, saus."])
    card(s, 4.86, 2.05, 3.65, 3.2, "Storage Cloud", ["Jika deploy serverless.", "Ganti upload lokal ke S3/Vercel Blob.", "DB bisa pindah ke Postgres/MySQL."])
    card(s, 8.9, 2.05, 3.65, 3.2, "Analytics", ["SEO lebih lengkap.", "Tracking conversion WhatsApp.", "Dashboard insight pelanggan."])
    closing_footer(s, 21)
    slides.append(s)

    s = Slide()
    s.rect(emu(-0.2), emu(-0.2), emu(4.2), emu(2.3), COLORS["orange"], opacity=15000)
    s.rect(emu(9.4), emu(4.9), emu(4.5), emu(2.4), COLORS["orange"], opacity=16000)
    s.text(emu(0.8), emu(1.35), emu(11.4), emu(0.5), ["Terima Kasih"], size=42, color=COLORS["white"], bold=True, align="c", font="Aptos Display")
    s.text(emu(1.8), emu(2.18), emu(9.75), emu(0.72), ["VibeCMS F&B Edition siap digunakan sebagai CMS F&B modern yang sinkron antara landing page, backend, dan SQLite."], size=19, color=COLORS["muted"], align="c")
    s.rect(emu(4.85), emu(3.72), emu(3.65), emu(0.62), COLORS["orange"])
    s.text(emu(5.1), emu(3.91), emu(3.15), emu(0.24), ["Q&A / Demo"], size=16, color=COLORS["white"], bold=True, align="c")
    slides.append(s)

    return slides, images


def write_pptx(slides: list[Slide], media: dict[int, Path]) -> None:
    if OUTPUT.exists():
        OUTPUT.unlink()

    presentation_rels = [("rId1", "slideMaster", "slideMasters/slideMaster1.xml")]
    presentation_rels.extend(
        (f"rId{i + 1}", "slide", f"slides/slide{i}.xml")
        for i in range(1, len(slides) + 1)
    )

    with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", content_types(len(slides), media))
        z.writestr("_rels/.rels", rels_xml([
            ("rId1", "officeDocument", "ppt/presentation.xml"),
            ("rId2", "core", "docProps/core.xml"),
            ("rId3", "app", "docProps/app.xml"),
        ]))
        z.writestr("docProps/app.xml", app_props(len(slides)))
        z.writestr("docProps/core.xml", core_props())
        z.writestr("ppt/presentation.xml", presentation_xml(len(slides)))
        z.writestr("ppt/_rels/presentation.xml.rels", rels_xml(presentation_rels))
        z.writestr("ppt/slideMasters/slideMaster1.xml", master_xml())
        z.writestr("ppt/slideMasters/_rels/slideMaster1.xml.rels", rels_xml([
            ("rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"),
            ("rId2", "theme", "../theme/theme1.xml"),
        ]))
        z.writestr("ppt/slideLayouts/slideLayout1.xml", layout_xml())
        z.writestr("ppt/slideLayouts/_rels/slideLayout1.xml.rels", rels_xml([
            ("rId1", "slideMaster", "../slideMasters/slideMaster1.xml"),
        ]))
        z.writestr("ppt/theme/theme1.xml", theme_xml())

        for index, slide in enumerate(slides, start=1):
            z.writestr(f"ppt/slides/slide{index}.xml", slide.xml())
            rels = [("rId1", "slideLayout", "../slideLayouts/slideLayout1.xml")]
            rels.extend(slide.rels)
            z.writestr(f"ppt/slides/_rels/slide{index}.xml.rels", rels_xml(rels))

        for media_id, path in media.items():
            z.write(path, f"ppt/media/image{media_id}{path.suffix.lower()}")


def main() -> None:
    slides, media = build_slides()
    write_pptx(slides, media)
    print(OUTPUT)


if __name__ == "__main__":
    main()
