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


OUTPUT = WORKSPACE_DIR / "VibeCMS_FnB_Project_Presentation_Detail_20260608.pptx"


def add_picture(slide: Slide, media: dict[int, Path], path: Path, x: float, y: float, w: float, h: float) -> None:
    if not path.exists():
        return
    media_id = len(media) + 1
    media[media_id] = path
    px, py, pw, ph = fit_image(path, emu(x), emu(y), emu(w), emu(h))
    slide.picture(media_id, f"rId{len(slide.rels) + 2}", path.name, px, py, pw, ph)


def title(slide: Slide, eyebrow: str, heading: str, subtitle: str = "") -> None:
    slide.text(emu(0.65), emu(0.48), emu(8.0), emu(0.34), [eyebrow], size=11, color=COLORS["orange"], bold=True)
    slide.text(emu(0.65), emu(0.92), emu(11.7), emu(0.75), [heading], size=30, color=COLORS["white"], bold=True, font="Aptos Display")
    if subtitle:
        slide.text(emu(0.68), emu(1.62), emu(11.4), emu(0.42), [subtitle], size=13, color=COLORS["muted"])


def light_title(slide: Slide, eyebrow: str, heading: str, subtitle: str = "") -> None:
    slide.rect(emu(0), emu(0), emu(13.34), emu(0.86), COLORS["navy"], radius=False)
    slide.text(emu(0.65), emu(0.28), emu(8.0), emu(0.22), [eyebrow], size=10, color=COLORS["orange"], bold=True)
    slide.text(emu(0.65), emu(1.12), emu(11.7), emu(0.7), [heading], size=28, color=COLORS["navy"], bold=True, font="Aptos Display")
    if subtitle:
        slide.text(emu(0.68), emu(1.78), emu(11.3), emu(0.35), [subtitle], size=12, color=COLORS["slate"])


def footer(slide: Slide, number: int, light: bool = False) -> None:
    color = COLORS["slate"] if light else COLORS["muted"]
    slide.text(emu(0.55), emu(7.04), emu(5.5), emu(0.2), ["VibeCMS F&B Edition | Implementasi Proyek TI | 2026"], size=7, color=color)
    slide.text(emu(12.0), emu(7.04), emu(0.75), emu(0.2), [str(number).zfill(2)], size=7, color=color, align="r")


def card(slide: Slide, x: float, y: float, w: float, h: float, head: str, body: list[str], dark: bool = True) -> None:
    fill = COLORS["navy2"] if dark else COLORS["white"]
    border = "26324A" if dark else "E2E8F0"
    head_color = COLORS["white"] if dark else COLORS["navy"]
    body_color = COLORS["muted"] if dark else COLORS["slate"]
    slide.rect(emu(x), emu(y), emu(w), emu(h), fill, border=border)
    slide.text(emu(x + 0.18), emu(y + 0.16), emu(w - 0.36), emu(0.28), [head], size=13, color=head_color, bold=True)
    slide.text(emu(x + 0.18), emu(y + 0.52), emu(w - 0.36), emu(h - 0.55), body, size=9, color=body_color, spacing=28)


def bullets(slide: Slide, x: float, y: float, w: float, lines: list[str], light: bool = False, size: int = 13) -> None:
    color = COLORS["slate"] if light else COLORS["muted"]
    slide.text(emu(x), emu(y), emu(w), emu(5.2), [f"- {line}" for line in lines], size=size, color=color, spacing=42)


def section_slide(kicker: str, heading: str, subtitle: str, number: int) -> Slide:
    s = Slide(COLORS["navy"])
    s.rect(emu(-0.3), emu(-0.2), emu(4.2), emu(2.3), COLORS["orange"], opacity=15500)
    s.rect(emu(9.2), emu(4.7), emu(4.7), emu(2.4), COLORS["orange"], opacity=15000)
    s.text(emu(0.85), emu(1.78), emu(4.0), emu(0.28), [kicker], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.82), emu(2.18), emu(11.2), emu(0.95), [heading], size=38, color=COLORS["white"], bold=True, font="Aptos Display")
    s.text(emu(0.86), emu(3.22), emu(9.8), emu(0.52), [subtitle], size=17, color=COLORS["muted"])
    footer(s, number)
    return s


def table(slide: Slide, x: float, y: float, widths: list[float], rows: list[list[str]], light: bool = False, size: int = 8) -> None:
    row_h = 0.46
    for r, row in enumerate(rows):
        cx = x
        for c, text in enumerate(row):
            is_header = r == 0
            fill = COLORS["orange"] if is_header else (COLORS["white"] if light else COLORS["navy2"])
            border = "E2E8F0" if light else "26324A"
            text_color = COLORS["white"] if is_header else (COLORS["slate"] if light else COLORS["muted"])
            slide.rect(emu(cx), emu(y + r * row_h), emu(widths[c]), emu(row_h), fill, radius=False, border=border)
            slide.text(emu(cx + 0.08), emu(y + r * row_h + 0.13), emu(widths[c] - 0.16), emu(0.16), [text], size=size, color=text_color, bold=is_header)
            cx += widths[c]


def build_slides() -> tuple[list[Slide], dict[int, Path]]:
    slides: list[Slide] = []
    media: dict[int, Path] = {}
    landing_image = WORKSPACE_DIR / "File" / "UI_Landing_Page_pages-to-jpg-0001.jpg"
    class_diagram = WORKSPACE_DIR / "File" / "Implementasi Proyek TI-Class Diagram.png"

    s = Slide(COLORS["navy"])
    s.rect(emu(-0.4), emu(-0.35), emu(4.4), emu(3.1), COLORS["orange"], opacity=17000)
    s.rect(emu(9.7), emu(4.7), emu(4.4), emu(2.4), COLORS["orange"], opacity=15000)
    s.text(emu(0.78), emu(0.72), emu(3.8), emu(0.34), ["VibeCMS"], size=18, color=COLORS["white"], bold=True)
    s.text(emu(0.78), emu(1.74), emu(4.2), emu(0.28), ["PRESENTASI PROJEK DETAIL"], size=11, color=COLORS["orange"], bold=True)
    s.rich_text(
        emu(0.75),
        emu(2.15),
        emu(9.2),
        emu(1.55),
        [("VibeCMS: ", COLORS["white"], True), ("F&B Edition", COLORS["orange"], True)],
        size=54,
    )
    s.text(emu(0.8), emu(3.8), emu(7.9), emu(0.72), ["Landing page dan CMS terintegrasi untuk promosi digital, operasional transaksi, stok, laporan, dan deployment UMKM F&B."], size=18, color=COLORS["muted"])
    s.text(emu(0.8), emu(6.68), emu(6.0), emu(0.22), ["Implementasi Proyek TI | 2026"], size=10, color=COLORS["muted"])
    slides.append(s)

    s = Slide()
    title(s, "01 | Gambaran Deck", "Struktur Presentasi Detail", "Deck ini dibuat untuk presentasi yang membutuhkan penjelasan lengkap, bukan hanya ringkasan.")
    agenda = [
        ("Konteks", "Latar belakang, masalah, tujuan, stakeholder."),
        ("SRS", "Requirement awal, penyesuaian, dan status implementasi."),
        ("Produk", "Landing page, CMS, role, transaksi, stok, laporan."),
        ("Teknis", "Arsitektur, database, API, auth, upload, export."),
        ("Deploy", "ZIP, environment, VPS, backup, dan risiko."),
        ("Demo", "Alur demo yang bisa diikuti saat presentasi."),
    ]
    for i, (head, body) in enumerate(agenda):
        col = i % 3
        row = i // 3
        card(s, 0.75 + col * 4.08, 2.2 + row * 1.62, 3.75, 1.22, head, [body])
    footer(s, 2)
    slides.append(s)

    slides.append(section_slide("BAGIAN 1", "Konteks dan Kebutuhan", "Kenapa sistem ini dibuat dan masalah apa yang diselesaikan.", 3))

    s = Slide()
    title(s, "02 | Latar Belakang", "Masalah Utama UMKM F&B", "SRS awal menyoroti dua masalah besar: promosi digital dan pencatatan operasional.")
    card(s, 0.75, 2.1, 3.75, 3.25, "Promosi digital belum kuat", ["Banyak UMKM masih mengandalkan media sosial.", "Tidak ada website resmi yang rapi dan profesional.", "Informasi menu, harga, lokasi, testimoni tidak terpusat.", "CTA pemesanan belum konsisten."])
    card(s, 4.82, 2.1, 3.75, 3.25, "Pencatatan masih manual", ["Transaksi dicatat di buku atau Excel.", "Rawan human error dan duplikasi.", "Laporan harian/bulanan butuh rekap manual.", "Owner sulit melihat kondisi bisnis real-time."])
    card(s, 8.9, 2.1, 3.75, 3.25, "Konten sulit diperbarui", ["Promo dan menu sering berubah.", "Owner tidak ingin bergantung developer.", "Galeri/testimoni perlu bisa dikelola sendiri.", "Konten publik harus sinkron dengan CMS."])
    footer(s, 4)
    slides.append(s)

    s = Slide()
    title(s, "03 | Problem Statement", "Masalah yang Diterjemahkan Menjadi Solusi")
    table(s, 0.75, 2.05, [3.15, 4.35, 4.35], [
        ["Masalah", "Dampak", "Solusi di Project"],
        ["Promosi tersebar", "Calon pelanggan sulit menemukan info lengkap", "Landing page publik yang rapi dan responsif"],
        ["Konten statis", "Update menu/promo lambat", "CMS konten promosi"],
        ["Keuangan manual", "Laporan tidak real-time", "Transaksi dan laporan otomatis"],
        ["Stok tidak terpantau", "Bahan bisa habis tanpa peringatan", "Stok minimal dan riwayat stok"],
        ["Akses pengguna sama", "Risiko data tidak sesuai role", "Role access Admin/Owner/Kasir"],
        ["Deploy rumit", "Sulit dipindah ke server", "ZIP deploy + SQLite + panduan"],
    ], size=8)
    footer(s, 5)
    slides.append(s)

    s = Slide()
    title(s, "04 | Stakeholder", "Siapa yang Menggunakan Sistem")
    card(s, 0.75, 2.05, 3.75, 3.25, "Publik / Pelanggan", ["Melihat menu dan harga.", "Melihat galeri dan testimoni.", "Mencari lokasi dan kontak.", "Melakukan CTA via WhatsApp.", "Mengirim pesan/testimoni."])
    card(s, 4.82, 2.05, 3.75, 3.25, "Owner / Marketing", ["Mengelola konten promosi.", "Melihat dashboard bisnis.", "Membaca laporan laba/rugi.", "Memantau pesan masuk dan testimoni.", "Mengatur konten landing."])
    card(s, 8.9, 2.05, 3.75, 3.25, "Admin / Kasir", ["Admin mengelola akun dan audit login.", "Kasir mencatat transaksi harian.", "Kasir mengupdate stok.", "Kasir melihat riwayat transaksinya sendiri.", "Semua akses dibatasi role."])
    footer(s, 6)
    slides.append(s)

    s = Slide()
    title(s, "05 | Tujuan Project", "Target yang Harus Dicapai")
    bullets(s, 0.9, 2.15, 11.5, [
        "Menyediakan landing page F&B yang modern, responsif, dan informatif.",
        "Menyediakan CMS agar konten promosi dapat dikelola tanpa mengubah kode.",
        "Mencatat pemasukan dan pengeluaran harian secara real-time.",
        "Mengelola stok sederhana dengan stok minimal dan riwayat perubahan.",
        "Menghasilkan laporan keuangan yang bisa diekspor ke file.",
        "Mengatur akses berdasarkan role Admin, Owner, dan Kasir.",
        "Menyiapkan sistem agar mudah dipindahkan ke server melalui ZIP deploy.",
    ], size=16)
    footer(s, 7)
    slides.append(s)

    slides.append(section_slide("BAGIAN 2", "SRS dan Cakupan Implementasi", "Bagaimana requirement awal diterjemahkan ke fitur nyata.", 8))

    s = Slide(COLORS["light"])
    light_title(s, "06 | Requirement SRS", "Functional Requirement Utama", "Requirement yang menjadi dasar implementasi VibeCMS.")
    table(s, 0.72, 2.2, [2.0, 5.0, 4.55], [
        ["Kode", "Requirement", "Status Project"],
        ["FR-LP1", "Hero, tentang, menu, galeri, testimoni, lokasi, kontak", "Selesai"],
        ["FR-LP2", "CTA WhatsApp", "Selesai"],
        ["FR-LP3", "Galeri foto/video", "Selesai"],
        ["FR-LP4", "Responsive desktop/tablet/mobile", "Selesai"],
        ["FR-CMS1", "Login multi-role", "Selesai"],
        ["FR-CMS2", "CRUD konten promosi", "Selesai"],
        ["FR-CMS3", "Pencatatan transaksi", "Selesai"],
        ["FR-CMS4", "Manajemen stok sederhana", "Selesai + riwayat"],
        ["FR-CMS5", "Laporan laba rugi otomatis", "Selesai"],
        ["FR-CMS6", "Dashboard visual", "Selesai"],
        ["FR-CMS7", "Monitoring login", "Selesai"],
    ], light=True, size=7)
    footer(s, 9, light=True)
    slides.append(s)

    s = Slide(COLORS["light"])
    light_title(s, "07 | Perubahan dari SRS", "Penyesuaian Karena Kebutuhan Terbaru", "Beberapa keputusan teknis disesuaikan agar deploy lebih sederhana.")
    table(s, 0.72, 2.22, [3.1, 4.25, 4.25], [
        ["Area", "SRS Awal", "Project Sekarang"],
        ["Database", "MySQL + Prisma", "SQLite + Prisma"],
        ["Upload", "UploadThing", "Local upload public/uploads"],
        ["Deployment", "Vercel + Railway", "ZIP deploy, lebih cocok VPS"],
        ["Framework", "Next.js 14", "Next.js 16.2.7"],
        ["UI", "Wireframe dasar", "Modern, dark mode, slider, responsive"],
        ["Peta", "Alamat statis", "Google Maps embed"],
        ["Form publik", "CTA WhatsApp", "CTA + form kontak + form testimoni"],
        ["Export", "Excel/PDF", ".xlsx dan .pdf asli"],
    ], light=True, size=8)
    footer(s, 10, light=True)
    slides.append(s)

    s = Slide()
    title(s, "08 | Scope Final", "Apa yang Masuk dan Tidak Masuk Project")
    card(s, 0.75, 2.05, 3.75, 3.25, "Masuk Scope", ["Landing page publik.", "CMS konten promosi.", "Transaksi dan laporan.", "Stok dan riwayat stok.", "Login multi-role.", "Upload lokal.", "Export XLSX/PDF.", "Deploy ZIP."])
    card(s, 4.82, 2.05, 3.75, 3.25, "Tidak Masuk Scope", ["Payment gateway.", "E-commerce checkout.", "Pajak otomatis.", "Akuntansi profesional.", "Multi-cabang.", "Cloud object storage.", "Resep bahan per menu detail."])
    card(s, 8.9, 2.05, 3.75, 3.25, "Catatan", ["Project fokus UMKM F&B skala kecil-menengah.", "SQLite dipilih karena mudah dipindah dan dibackup.", "Untuk serverless perlu ubah storage dan DB.", "Fitur bisa dikembangkan bertahap."])
    footer(s, 11)
    slides.append(s)

    slides.append(section_slide("BAGIAN 3", "Produk: Landing Page dan CMS", "Bagian ini menjelaskan fitur dari sisi pengguna.", 12))

    s = Slide(COLORS["light"])
    light_title(s, "09 | Landing Page", "Tampilan Publik untuk Calon Pelanggan", "Landing page menjadi wajah utama bisnis.")
    light_card = lambda x, y, w, h, head, body: card(s, x, y, w, h, head, body, dark=False)
    light_card(0.72, 2.2, 3.7, 3.2, "Section", ["Beranda.", "Tentang Kami.", "Menu.", "Galeri.", "Testimoni.", "Lokasi.", "Hubungi Kami."])
    light_card(4.82, 2.2, 3.7, 3.2, "Interaksi", ["Pesan via WhatsApp.", "Lihat menu lengkap.", "Form hubungi kami.", "Form isi testimoni.", "Link Instagram/TikTok."])
    light_card(8.92, 2.2, 3.7, 3.2, "UX", ["Header sticky.", "Active state navigation.", "Slider kanan/kiri.", "Dark mode.", "Responsive mobile/tablet."])
    footer(s, 13, light=True)
    slides.append(s)

    s = Slide(COLORS["light"])
    light_title(s, "10 | Preview Landing Page", "Desain Mengikuti Referensi UI", "Gambar landing page dipakai sebagai konteks visual.")
    s.rect(emu(0.75), emu(2.15), emu(11.85), emu(4.4), COLORS["white"], border="CBD5E1")
    add_picture(s, media, landing_image, 0.95, 2.34, 11.45, 4.02)
    footer(s, 14, light=True)
    slides.append(s)

    s = Slide()
    title(s, "11 | CMS Dashboard", "Ringkasan Operasional Bisnis")
    card(s, 0.75, 2.12, 3.75, 3.0, "Statistik", ["Pemasukan hari ini.", "Pengeluaran hari ini.", "Laba/rugi.", "Transaksi bulan ini.", "Stok rendah."])
    card(s, 4.82, 2.12, 3.75, 3.0, "Visualisasi", ["Chart pemasukan/pengeluaran.", "Transaksi terbaru.", "Data dashboard mengikuti role.", "Kasir hanya melihat data yang relevan."])
    card(s, 8.9, 2.12, 3.75, 3.0, "Manfaat", ["Owner cepat membaca kondisi bisnis.", "Kasir fokus input operasional.", "Admin memonitor sistem.", "Data tidak perlu rekap manual."])
    footer(s, 15)
    slides.append(s)

    s = Slide()
    title(s, "12 | Modul Konten Promosi", "Konten Landing Page Dikelola dari CMS")
    table(s, 0.72, 2.12, [2.4, 4.6, 4.6], [
        ["Modul", "Data yang Dikelola", "Dampak ke Landing Page"],
        ["Menu", "Nama, harga, deskripsi, gambar, status aktif", "Muncul di slider Menu"],
        ["Galeri", "URL/upload gambar, keterangan, tipe foto/video", "Muncul di slider Galeri"],
        ["Banner", "Judul, gambar, deskripsi, tanggal, status", "Muncul di hero promo"],
        ["Testimoni", "Nama, isi, rating, foto, status tampil", "Muncul di slider Review"],
        ["Pengaturan Landing", "Brand, hero, kontak, alamat, sosial media", "Mengubah teks dan info publik"],
        ["Pesan Masuk", "Nama, telepon, pesan, status", "Menyimpan form kontak pengunjung"],
    ], size=8)
    footer(s, 16)
    slides.append(s)

    s = Slide()
    title(s, "13 | Upload Gambar", "CMS Tidak Hanya Mengandalkan Link")
    card(s, 0.75, 2.05, 3.75, 3.35, "Input Gambar", ["Admin/Owner bisa upload dari lokal.", "Tetap bisa isi URL eksternal.", "Preview gambar langsung muncul.", "Field dipakai ulang di beberapa modul."])
    card(s, 4.82, 2.05, 3.75, 3.35, "API Upload", ["Endpoint: /api/uploads.", "Format: JPG, PNG, WEBP, GIF.", "Maksimal 5 MB.", "Wajib login.", "Path hasil: /uploads/nama-file."])
    card(s, 8.9, 2.05, 3.75, 3.35, "Implikasi Deploy", ["File disimpan di public/uploads.", "Harus dibackup saat redeploy.", "Paling cocok di VPS.", "Untuk Vercel/serverless perlu object storage."])
    footer(s, 17)
    slides.append(s)

    s = Slide()
    title(s, "14 | Role Access Matrix", "Hak Akses Dibuat Lebih Ketat")
    table(s, 0.72, 2.08, [3.0, 2.8, 2.8, 2.8], [
        ["Modul", "Admin", "Owner", "Kasir"],
        ["Dashboard", "Bisa", "Bisa", "Bisa"],
        ["Kelola Akun", "Bisa", "Tidak", "Tidak"],
        ["Menu/Galeri/Banner", "Bisa", "Bisa", "Tidak"],
        ["Testimoni/Pesan", "Bisa", "Bisa", "Tidak"],
        ["Pengaturan Landing", "Bisa", "Bisa", "Tidak"],
        ["Transaksi", "Bisa", "Bisa", "Bisa"],
        ["Riwayat", "Semua", "Semua", "Milik sendiri"],
        ["Stok", "Bisa", "Bisa", "Bisa"],
        ["Laporan", "Bisa", "Bisa", "Tidak"],
    ], size=8)
    footer(s, 18)
    slides.append(s)

    slides.append(section_slide("BAGIAN 4", "Operasional: Transaksi, Stok, Laporan", "Bagian ini menjelaskan fitur bisnis utama di CMS.", 19))

    s = Slide()
    title(s, "15 | Transaksi", "Pencatatan Pemasukan dan Pengeluaran")
    card(s, 0.75, 2.05, 3.75, 3.35, "Data transaksi", ["Tanggal.", "Tipe pemasukan/pengeluaran.", "Jumlah.", "Keterangan.", "Metode pembayaran.", "User pencatat."])
    card(s, 4.82, 2.05, 3.75, 3.35, "Pemasukan dari menu", ["Bisa pilih menu terjual.", "Masukkan jumlah item.", "Total otomatis harga x qty.", "Keterangan bisa otomatis dari menu."])
    card(s, 8.9, 2.05, 3.75, 3.35, "Kontrol data", ["Kasir memakai session user.", "Kasir hanya melihat transaksi sendiri.", "Owner/Admin bisa melihat data global.", "Delete transaksi bisa rollback stok."])
    footer(s, 20)
    slides.append(s)

    s = Slide()
    title(s, "16 | Stok Otomatis", "Transaksi Bisa Mengurangi Stok")
    table(s, 0.72, 2.08, [3.1, 4.3, 4.3], [
        ["Langkah", "Proses", "Hasil"],
        ["1", "Kasir memilih menu dan qty", "Jumlah rupiah dihitung otomatis"],
        ["2", "Kasir memilih stok yang dikurangi", "Sistem tahu bahan mana yang keluar"],
        ["3", "Sistem cek stok tersedia", "Jika kurang, transaksi ditolak"],
        ["4", "Transaksi disimpan", "Stok berkurang dalam database"],
        ["5", "Riwayat stok dibuat", "Audit perubahan stok tercatat"],
        ["6", "Transaksi dihapus", "Stok dikembalikan dan riwayat dibuat"],
    ], size=8)
    footer(s, 21)
    slides.append(s)

    s = Slide()
    title(s, "17 | Riwayat Stok", "Audit Perubahan Persediaan")
    card(s, 0.75, 2.05, 3.75, 3.35, "Kapan tercatat", ["Barang stok dibuat.", "Stok ditambah.", "Stok dikurangi.", "Detail stok diubah.", "Barang dihapus.", "Stok keluar karena penjualan."])
    card(s, 4.82, 2.05, 3.75, 3.35, "Data riwayat", ["Nama barang.", "Aksi.", "Jumlah perubahan.", "Stok sebelum.", "Stok sesudah.", "User pencatat.", "Waktu dan keterangan."])
    card(s, 8.9, 2.05, 3.75, 3.35, "Manfaat", ["Owner bisa audit stok.", "Kasir punya jejak input.", "Kesalahan lebih mudah ditelusuri.", "Data tidak hanya angka terakhir."])
    footer(s, 22)
    slides.append(s)

    s = Slide()
    title(s, "18 | Laporan", "Rekap Keuangan dan Export")
    card(s, 0.75, 2.08, 3.75, 3.2, "Filter periode", ["Harian.", "Mingguan.", "Bulanan.", "Custom tanggal awal-akhir."])
    card(s, 4.82, 2.08, 3.75, 3.2, "Isi laporan", ["Total pemasukan.", "Total pengeluaran.", "Laba/rugi.", "Grafik penjualan.", "Grafik laba/rugi.", "Detail transaksi."])
    card(s, 8.9, 2.08, 3.75, 3.2, "Export file", ["Export .xlsx asli.", "Export .pdf asli.", "Endpoint /api/laporan/export.", "Akses hanya Admin/Owner."])
    footer(s, 23)
    slides.append(s)

    s = Slide()
    title(s, "19 | Login Activity", "Audit Keamanan Login")
    bullets(s, 0.9, 2.15, 11.4, [
        "Setiap login sukses dicatat ke tabel LoginActivity.",
        "Login gagal juga dicatat, termasuk username yang tidak dikenal.",
        "IP address disimpan jika header x-forwarded-for atau x-real-ip tersedia.",
        "Admin dapat melihat aktivitas login terbaru dari halaman Kelola Akun.",
        "Pencatatan login tidak memblokir proses login jika logging gagal.",
        "Password tetap disimpan dengan bcrypt hash, bukan plaintext.",
    ], size=16)
    footer(s, 24)
    slides.append(s)

    slides.append(section_slide("BAGIAN 5", "Teknis Sistem", "Detail implementasi backend, database, API, dan keamanan.", 25))

    s = Slide()
    title(s, "20 | Technology Stack", "Stack yang Dipakai")
    table(s, 0.72, 2.08, [3.0, 4.15, 4.45], [
        ["Layer", "Teknologi", "Alasan"],
        ["Frontend", "Next.js 16 + React 19", "Full-stack app router, SEO, server rendering"],
        ["Styling", "Tailwind CSS", "Cepat, responsive, mudah konsisten"],
        ["Backend", "Next.js API Routes", "API dalam satu repository"],
        ["Database", "SQLite", "Sederhana, file-based, mudah deploy kecil"],
        ["ORM", "Prisma 7", "Schema jelas, migration, query type-safe"],
        ["Auth", "NextAuth Credentials", "Login multi-role sederhana"],
        ["Upload", "Local filesystem", "Cocok untuk VPS dan ZIP deploy"],
        ["Chart", "Recharts", "Visualisasi dashboard/laporan"],
    ], size=8)
    footer(s, 26)
    slides.append(s)

    s = Slide()
    title(s, "21 | Arsitektur Aplikasi", "Alur dari Browser ke Database")
    steps = [
        ("Client", "Publik membuka landing page. User CMS membuka dashboard."),
        ("Next.js", "Route publik, route dashboard, server/client components."),
        ("API Routes", "CRUD, auth-protected endpoints, upload, export."),
        ("Prisma", "Query database melalui schema dan migrations."),
        ("SQLite", "Menyimpan konten, transaksi, stok, user, logs."),
    ]
    for i, (head, body) in enumerate(steps):
        x = 0.65 + i * 2.52
        card(s, x, 2.7, 2.05, 1.55, head, [body])
        if i < len(steps) - 1:
            s.rect(emu(x + 2.11), emu(3.45), emu(0.32), emu(0.07), COLORS["orange"], radius=False)
    card(s, 1.2, 5.0, 4.0, 0.9, "public/uploads", ["Storage gambar lokal."])
    card(s, 7.65, 5.0, 4.0, 0.9, ".env", ["DATABASE_URL, AUTH_SECRET, AUTH_URL."])
    footer(s, 27)
    slides.append(s)

    s = Slide(COLORS["light"])
    light_title(s, "22 | Model Database", "Class/Entity Utama", "Struktur model mengikuti SRS dan ditambah kebutuhan baru.")
    if class_diagram.exists():
        s.rect(emu(0.72), emu(2.18), emu(5.7), emu(4.0), COLORS["white"], border="CBD5E1")
        add_picture(s, media, class_diagram, 0.92, 2.38, 5.3, 3.6)
    card(s, 6.72, 2.18, 5.85, 4.0, "Model utama", ["User, UserSetting, LoginActivity.", "Menu, MenuImage, Galeri, BannerPromo.", "Testimoni, ContactMessage, SiteSetting.", "Transaksi terhubung ke User, Menu, dan Stok.", "Stok memiliki StokHistory untuk audit."], dark=False)
    footer(s, 28, light=True)
    slides.append(s)

    s = Slide()
    title(s, "23 | API Utama", "Endpoint yang Menjadi Penghubung FE dan DB")
    table(s, 0.72, 2.08, [3.0, 4.2, 4.45], [
        ["Endpoint", "Fungsi", "Akses"],
        ["/api/menu", "CRUD menu dan daftar menu untuk transaksi", "GET semua role, write Admin/Owner"],
        ["/api/galeri", "CRUD galeri", "Admin/Owner"],
        ["/api/banner", "CRUD banner promo", "Admin/Owner"],
        ["/api/testimoni", "Moderasi testimoni", "Admin/Owner"],
        ["/api/transaksi", "Catat dan baca transaksi", "Semua role, Kasir scoped"],
        ["/api/stok", "CRUD dan update stok", "Semua role"],
        ["/api/stok-history", "Riwayat perubahan stok", "Semua role"],
        ["/api/laporan/export", "Export XLSX/PDF", "Admin/Owner"],
        ["/api/uploads", "Upload gambar lokal", "Admin/Owner"],
    ], size=7)
    footer(s, 29)
    slides.append(s)

    s = Slide()
    title(s, "24 | Authorization Flow", "Proteksi Dilakukan di UI dan API")
    bullets(s, 0.9, 2.15, 11.4, [
        "Sidebar menyembunyikan menu yang tidak sesuai role.",
        "Middleware memblokir akses langsung ke halaman dashboard yang tidak boleh dibuka.",
        "Middleware juga memblokir API berdasarkan role.",
        "API tertentu tetap melakukan pengecekan role/session eksplisit untuk keamanan tambahan.",
        "Kasir bisa GET daftar menu untuk transaksi, tapi tidak bisa membuka halaman CRUD Menu.",
        "Data transaksi Kasir difilter berdasarkan userId session.",
    ], size=15)
    footer(s, 30)
    slides.append(s)

    s = Slide()
    title(s, "25 | Data Flow Landing Page", "Bagaimana Konten Publik Tersinkron")
    table(s, 0.72, 2.08, [3.0, 4.2, 4.45], [
        ["Modul CMS", "Data dari Database", "Tampil di Landing"],
        ["Pengaturan Landing", "Brand, hero, about, kontak, sosial", "Header, hero, footer, kontak"],
        ["Banner Promo", "Banner aktif terbaru", "Hero card promo"],
        ["Menu", "Menu status aktif", "Slider Menu"],
        ["Galeri", "Galeri tipe foto", "Slider Galeri"],
        ["Testimoni", "Status tampil true", "Slider Review"],
        ["ContactMessage", "Pesan dari form publik", "Masuk ke CMS Pesan"],
        ["Testimoni Publik", "Review dari tamu", "Masuk ke moderasi testimoni"],
    ], size=8)
    footer(s, 31)
    slides.append(s)

    s = Slide()
    title(s, "26 | SEO dan Crawling", "Landing Page Lebih Siap Online")
    card(s, 0.75, 2.08, 3.75, 3.2, "Metadata", ["Title bukan default Next.js.", "Description sesuai produk.", "Keywords VibeCMS/F&B.", "OpenGraph untuk preview link.", "HTML lang = id."])
    card(s, 4.82, 2.08, 3.75, 3.2, "Sitemap", ["Route /sitemap.xml.", "Menunjukkan halaman publik utama.", "Menggunakan AUTH_URL sebagai base URL.", "Membantu indexing mesin pencari."])
    card(s, 8.9, 2.08, 3.75, 3.2, "Robots", ["Route /robots.txt.", "Allow landing page.", "Disallow dashboard dan API.", "Mencegah crawler masuk area privat."])
    footer(s, 32)
    slides.append(s)

    slides.append(section_slide("BAGIAN 6", "Deployment dan Operasional", "Bagaimana project dipaketkan, dijalankan, dan dibackup.", 33))

    s = Slide()
    title(s, "27 | Paket Deploy", "ZIP yang Tinggal Diextract")
    card(s, 0.75, 2.08, 3.75, 3.2, "Masuk ZIP", ["Source code.", "package.json dan package-lock.json.", "Prisma schema/migrations.", "DEPLOYMENT.md.", ".env.example.", "public/uploads/.gitkeep."])
    card(s, 4.82, 2.08, 3.75, 3.2, "Tidak Masuk ZIP", ["node_modules.", ".next.", ".env.", "dev.db.", "File log/cache.", "Database development lokal."])
    card(s, 8.9, 2.08, 3.75, 3.2, "Kenapa begitu", ["ZIP lebih kecil.", "Tidak membawa secret.", "Tidak membawa data coba-coba.", "Dependency diinstall di server.", "Database production dibuat saat deploy."])
    footer(s, 34)
    slides.append(s)

    s = Slide()
    title(s, "28 | Langkah Deploy", "Urutan Sampai Aplikasi Jalan")
    table(s, 0.72, 2.08, [1.3, 4.7, 5.7], [
        ["No", "Command", "Tujuan"],
        ["1", "unzip vibecms-fb-edition-deploy-20260608.zip", "Extract project"],
        ["2", "cd vibecms-fb-edition", "Masuk folder project"],
        ["3", "cp .env.example .env", "Buat file environment"],
        ["4", "edit .env", "Isi DATABASE_URL, AUTH_SECRET, AUTH_URL"],
        ["5", "npm install", "Install dependency"],
        ["6", "npm run deploy:prepare", "Generate Prisma, migrate, seed, build"],
        ["7", "npm run start", "Jalankan production server"],
    ], size=8)
    footer(s, 35)
    slides.append(s)

    s = Slide()
    title(s, "29 | Environment Variable", "Konfigurasi Minimum")
    card(s, 0.75, 2.08, 3.75, 3.2, "DATABASE_URL", ["Contoh: file:./production.db.", "Menentukan lokasi SQLite.", "File ini wajib dibackup.", "Untuk VPS bisa tetap di root project."])
    card(s, 4.82, 2.08, 3.75, 3.2, "AUTH_SECRET", ["Secret untuk NextAuth.", "Harus panjang dan acak.", "Jangan commit ke repository.", "Wajib berbeda dari local dev."])
    card(s, 8.9, 2.08, 3.75, 3.2, "AUTH_URL", ["Local: http://localhost:3000.", "Production: https://domain-anda.com.", "Dipakai metadata/sitemap/auth callback.", "Sesuaikan setelah domain aktif."])
    footer(s, 36)
    slides.append(s)

    s = Slide()
    title(s, "30 | Rekomendasi Hosting", "Kenapa VPS Lebih Cocok")
    card(s, 0.75, 2.08, 3.75, 3.2, "VPS Ubuntu", ["Cocok untuk SQLite.", "Cocok untuk upload lokal.", "Filesystem permanen.", "Bisa pakai PM2 + Nginx.", "Kontrol penuh backup."])
    card(s, 4.82, 2.08, 3.75, 3.2, "Vercel", ["Bagus untuk Next.js.", "Kurang cocok untuk SQLite lokal.", "Upload lokal tidak permanen.", "Butuh storage seperti Blob/S3.", "Butuh DB hosted."])
    card(s, 8.9, 2.08, 3.75, 3.2, "Alternatif", ["Railway/Render/Fly bisa memakai volume.", "Tetap perlu konfigurasi path DB/upload.", "Untuk project ini VPS paling lurus.", "VS Code hanya editor, bukan hosting."])
    footer(s, 37)
    slides.append(s)

    s = Slide()
    title(s, "31 | Backup dan Redeploy", "Data Penting yang Harus Disimpan")
    card(s, 0.75, 2.05, 3.75, 3.35, "Backup wajib", ["production.db.", ".env.", "Folder public/uploads.", "Jika memakai PM2: konfigurasi process.", "Nginx site config jika ada."])
    card(s, 4.82, 2.05, 3.75, 3.35, "Saat update ZIP", ["Stop aplikasi.", "Backup DB dan uploads.", "Extract source baru.", "Kembalikan .env dan uploads.", "npm install.", "npm run deploy:prepare.", "Restart aplikasi."])
    card(s, 8.9, 2.05, 3.75, 3.35, "Risiko", ["Kehilangan upload jika folder tertimpa.", "DB hilang jika tidak dibackup.", "AUTH_SECRET berubah bisa membuat session invalid.", "Serverless tidak menyimpan file lokal."])
    footer(s, 38)
    slides.append(s)

    slides.append(section_slide("BAGIAN 7", "Verifikasi, Risiko, dan Demo", "Bagian terakhir untuk menutup presentasi secara meyakinkan.", 39))

    s = Slide()
    title(s, "32 | Verifikasi Project", "Pengecekan yang Sudah Dilakukan")
    bullets(s, 0.9, 2.1, 11.4, [
        "Prisma migrate berhasil menerapkan migration SQLite.",
        "Prisma generate berhasil membuat client terbaru.",
        "npm run lint berhasil dengan 0 error.",
        "npm run build berhasil sampai production build.",
        "Route baru terdeteksi: login activity, stok history, laporan export, sitemap, robots.",
        "ZIP deploy diverifikasi: file penting masuk, file sensitif/cache tidak ikut.",
    ], size=16)
    footer(s, 40)
    slides.append(s)

    s = Slide()
    title(s, "33 | Risiko dan Mitigasi", "Hal yang Perlu Diantisipasi")
    table(s, 0.72, 2.08, [3.2, 4.2, 4.2], [
        ["Risiko", "Dampak", "Mitigasi"],
        ["SQLite di serverless", "DB bisa tidak permanen", "Deploy di VPS atau gunakan DB hosted"],
        ["Upload lokal hilang", "Gambar tidak tampil", "Backup public/uploads"],
        ["AUTH_SECRET bocor", "Keamanan session terganggu", "Simpan di .env, jangan commit"],
        ["Stok otomatis belum resep", "Pengurangan bahan belum granular", "Tambahkan mapping resep per menu"],
        ["Traffic besar", "SQLite bisa menjadi bottleneck", "Upgrade ke PostgreSQL/MySQL"],
        ["Domain/HTTPS belum siap", "SEO dan auth callback bermasalah", "Set AUTH_URL dan SSL dengan benar"],
    ], size=8)
    footer(s, 41)
    slides.append(s)

    s = Slide(COLORS["light"])
    light_title(s, "34 | Demo Script", "Alur Demo Saat Presentasi", "Ikuti urutan ini agar fitur terlihat saling terhubung.")
    steps = [
        ("1", "Buka landing page: tampilkan hero, menu, galeri, testimoni, kontak."),
        ("2", "Login Admin: buka dashboard dan kelola akun."),
        ("3", "Cek aktivitas login: tunjukkan audit success/failed."),
        ("4", "Tambah/edit menu atau banner: gunakan upload gambar lokal."),
        ("5", "Refresh landing page: tunjukkan data CMS sudah sinkron."),
        ("6", "Login Kasir: input transaksi menu dan kurangi stok otomatis."),
        ("7", "Buka stok: tunjukkan riwayat perubahan stok."),
        ("8", "Buka laporan: export .xlsx dan .pdf."),
    ]
    for idx, (num, text) in enumerate(steps):
        y = 2.15 + idx * 0.5
        s.rect(emu(0.82), emu(y), emu(0.34), emu(0.34), COLORS["orange"])
        s.text(emu(0.93), emu(y + 0.08), emu(0.12), emu(0.12), [num], size=7, color=COLORS["white"], bold=True, align="c")
        s.text(emu(1.38), emu(y + 0.07), emu(11.0), emu(0.16), [text], size=12, color=COLORS["navy"], bold=True)
    footer(s, 42, light=True)
    slides.append(s)

    s = Slide()
    title(s, "35 | Pengembangan Lanjutan", "Next Step Setelah MVP")
    card(s, 0.75, 2.08, 3.75, 3.2, "Resep per menu", ["Mapping bahan ke menu.", "Contoh 1 kebab memakai tortilla, daging, saus.", "Stok otomatis lebih akurat.", "Cocok untuk produksi nyata."])
    card(s, 4.82, 2.08, 3.75, 3.2, "Upgrade deploy", ["Object storage untuk gambar.", "PostgreSQL/MySQL hosted.", "CI/CD dari GitHub.", "Monitoring uptime dan logs."])
    card(s, 8.9, 2.08, 3.75, 3.2, "Fitur bisnis", ["QR invoice.", "Notifikasi WhatsApp/email.", "Multi outlet.", "Analitik pelanggan.", "Role permission lebih granular."])
    footer(s, 43)
    slides.append(s)

    s = Slide()
    s.rect(emu(-0.2), emu(-0.2), emu(4.2), emu(2.3), COLORS["orange"], opacity=15000)
    s.rect(emu(9.4), emu(4.9), emu(4.5), emu(2.4), COLORS["orange"], opacity=16000)
    s.text(emu(0.8), emu(1.25), emu(11.4), emu(0.52), ["Kesimpulan"], size=42, color=COLORS["white"], bold=True, align="c", font="Aptos Display")
    s.text(emu(1.65), emu(2.1), emu(10.1), emu(0.96), ["VibeCMS F&B Edition sudah menjadi aplikasi full-stack yang menyatukan landing page, CMS, transaksi, stok, laporan, role access, dan deploy sederhana berbasis SQLite."], size=18, color=COLORS["muted"], align="c")
    s.rect(emu(4.65), emu(3.75), emu(4.05), emu(0.62), COLORS["orange"])
    s.text(emu(4.95), emu(3.94), emu(3.45), emu(0.22), ["Q&A / Live Demo"], size=15, color=COLORS["white"], bold=True, align="c")
    slides.append(s)

    return slides, media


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
