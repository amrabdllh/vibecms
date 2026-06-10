from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile


ROOT_DIR = Path(__file__).resolve().parents[1]
WORKSPACE_DIR = ROOT_DIR.parent
OUTPUT_PATH = WORKSPACE_DIR / "SRS_VibeCMS_FnB_Edition_Terbaru_20260608.docx"


NS_W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"


def x(value: object) -> str:
    return escape(str(value), {'"': "&quot;"})


def run(text: object, *, bold: bool = False, color: str | None = None, size: int = 22) -> str:
    props = [f'<w:sz w:val="{size}"/>', f'<w:szCs w:val="{size}"/>']
    if bold:
        props.insert(0, "<w:b/>")
    if color:
        props.append(f'<w:color w:val="{color}"/>')
    return f"<w:r><w:rPr>{''.join(props)}</w:rPr><w:t xml:space=\"preserve\">{x(text)}</w:t></w:r>"


def paragraph(
    text: object = "",
    *,
    style: str | None = None,
    align: str | None = None,
    bold: bool = False,
    color: str | None = None,
    size: int = 22,
    before: int = 0,
    after: int = 120,
) -> str:
    props: list[str] = []
    if style:
        props.append(f'<w:pStyle w:val="{style}"/>')
    if align:
        props.append(f'<w:jc w:val="{align}"/>')
    props.append(f'<w:spacing w:before="{before}" w:after="{after}" w:line="276" w:lineRule="auto"/>')
    return f"<w:p><w:pPr>{''.join(props)}</w:pPr>{run(text, bold=bold, color=color, size=size)}</w:p>"


def rich_paragraph(parts: list[dict[str, object]], *, align: str | None = None, after: int = 120) -> str:
    props = [f'<w:spacing w:after="{after}" w:line="276" w:lineRule="auto"/>']
    if align:
        props.append(f'<w:jc w:val="{align}"/>')
    runs = "".join(
        run(
            part.get("text", ""),
            bold=bool(part.get("bold", False)),
            color=part.get("color") if isinstance(part.get("color"), str) else None,
            size=int(part.get("size", 22)),
        )
        for part in parts
    )
    return f"<w:p><w:pPr>{''.join(props)}</w:pPr>{runs}</w:p>"


def heading(text: object, level: int = 1) -> str:
    style = {1: "Heading1", 2: "Heading2", 3: "Heading3"}.get(level, "Heading3")
    return paragraph(text, style=style, after=120)


def bullet(text: object, *, level: int = 0) -> str:
    left = 360 + (level * 360)
    hanging = 180
    return (
        f'<w:p><w:pPr><w:spacing w:after="80" w:line="276" w:lineRule="auto"/>'
        f'<w:ind w:left="{left}" w:hanging="{hanging}"/></w:pPr>'
        f'{run("- ", size=22)}{run(text, size=22)}</w:p>'
    )


def page_break() -> str:
    return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'


def cell(text: object, *, header: bool = False) -> str:
    fill = '<w:shd w:fill="FFF3E8"/>' if header else ""
    color = "C2410C" if header else None
    content = ""
    lines = str(text).split("\n") if text is not None else [""]
    for idx, line in enumerate(lines):
        content += paragraph(line, bold=header, color=color, after=40 if idx < len(lines) - 1 else 80)
    return f'<w:tc><w:tcPr><w:tcW w:w="2400" w:type="dxa"/>{fill}</w:tcPr>{content}</w:tc>'


def table(rows: list[list[object]], *, header: bool = True) -> str:
    table_props = (
        '<w:tblPr>'
        '<w:tblStyle w:val="TableGrid"/>'
        '<w:tblW w:w="0" w:type="auto"/>'
        '<w:tblLook w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" '
        'w:noHBand="0" w:noVBand="1"/>'
        '</w:tblPr>'
    )
    body = []
    for row_idx, row in enumerate(rows):
        body.append("<w:tr>")
        for value in row:
            body.append(cell(value, header=header and row_idx == 0))
        body.append("</w:tr>")
    return f"<w:tbl>{table_props}{''.join(body)}</w:tbl>"


def section(title: str, intro: str | None = None) -> list[str]:
    parts = [heading(title, 1)]
    if intro:
        parts.append(paragraph(intro))
    return parts


def styles_xml() -> str:
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="{NS_W}">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos" w:cs="Aptos"/><w:sz w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:qFormat/>
    <w:rPr><w:b/><w:rFonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:sz w:val="44"/><w:color w:val="111827"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle">
    <w:name w:val="Subtitle"/>
    <w:qFormat/>
    <w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="24"/><w:color w:val="6B7280"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:spacing w:before="360" w:after="120"/></w:pPr>
    <w:rPr><w:b/><w:rFonts w:ascii="Aptos Display" w:hAnsi="Aptos Display"/><w:sz w:val="32"/><w:color w:val="EA580C"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:spacing w:before="260" w:after="100"/></w:pPr>
    <w:rPr><w:b/><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="26"/><w:color w:val="1F2937"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:spacing w:before="200" w:after="80"/></w:pPr>
    <w:rPr><w:b/><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="23"/><w:color w:val="374151"/></w:rPr>
  </w:style>
  <w:style w:type="table" w:styleId="TableGrid">
    <w:name w:val="Table Grid"/>
    <w:tblPr><w:tblBorders>
      <w:top w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
      <w:left w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
      <w:bottom w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
      <w:right w:val="single" w:sz="4" w:space="0" w:color="D1D5DB"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E5E7EB"/>
      <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E5E7EB"/>
    </w:tblBorders></w:tblPr>
  </w:style>
</w:styles>'''


def build_body() -> list[str]:
    body: list[str] = []

    body.extend(
        [
            paragraph("VIBE CODING", align="center", bold=True, color="EA580C", size=24, after=260),
            paragraph("Software Requirements Specification (SRS)", style="Title", align="center", after=80),
            paragraph("VibeCMS: F&B Edition", style="Title", align="center", after=80),
            paragraph(
                "Website Landing Page Terintegrasi dengan Content Management System untuk Promosi Digital, Operasional F&B, Stok, dan Pencatatan Keuangan",
                style="Subtitle",
                align="center",
                after=420,
            ),
            table(
                [
                    ["Atribut", "Keterangan"],
                    ["Versi Dokumen", "2.0 - SRS Terbaru Berdasarkan Implementasi Final"],
                    ["Tanggal", "8 Juni 2026"],
                    ["Basis Dokumen", "SRS awal VIBE CODING dan hasil pengembangan vibecms-fb-edition"],
                    ["Status", "Siap digunakan sebagai dokumentasi project dan lampiran presentasi"],
                ]
            ),
            paragraph("", after=240),
            table(
                [
                    ["Peran", "Nama"],
                    ["Project Manager", "Haidar Howari"],
                    ["System Analyst", "Fikri Raftanjani"],
                    ["UI/UX Designer", "Dafa Wibisena"],
                    ["Programmer", "Ammar Abdullah Al-Zahid"],
                    ["Quality Assurance", "Winasis Hardi Saputro"],
                ]
            ),
            page_break(),
        ]
    )

    body.extend(section("Riwayat Revisi Dokumen"))
    body.append(
        table(
            [
                ["Versi", "Tanggal", "Perubahan", "Keterangan"],
                ["1.0", "22 April 2026", "SRS awal", "Mendefinisikan konsep awal landing page + CMS F&B."],
                ["2.0", "8 Juni 2026", "SRS terbaru", "Disesuaikan dengan implementasi final Next.js, Prisma, SQLite, upload lokal, role access, export, dan deploy VPS."],
            ]
        )
    )

    body.extend(section("Daftar Isi"))
    for item in [
        "1. Pendahuluan",
        "2. Deskripsi Umum",
        "3. Ruang Lingkup Implementasi Final",
        "4. Aktor dan Hak Akses",
        "5. Requirement Fungsional",
        "6. Requirement Non-Fungsional",
        "7. Kebutuhan Antarmuka Eksternal",
        "8. Model Data dan Data Dictionary",
        "9. API dan Integrasi FE-BE",
        "10. Use Case dan Alur Proses",
        "11. Arsitektur Sistem dan Technology Stack",
        "12. Deployment dan Operasional",
        "13. Traceability dan Perubahan dari SRS Awal",
        "14. Acceptance Criteria",
        "15. Risiko, Batasan, dan Mitigasi",
        "16. Glossary",
    ]:
        body.append(bullet(item))
    body.append(page_break())

    body.extend(section("1. Pendahuluan"))
    body.append(
        paragraph(
            "VibeCMS: F&B Edition adalah aplikasi web fullstack untuk membantu usaha F&B skala kecil hingga menengah, khususnya usaha kebab, dalam melakukan promosi digital sekaligus mengelola operasional dasar seperti konten menu, galeri, testimoni, banner, pesan pelanggan, transaksi, stok, dan laporan keuangan."
        )
    )
    body.append(
        paragraph(
            "SRS terbaru ini memperbarui SRS awal berdasarkan hasil pengembangan aktual. Perubahan utama berada pada pemilihan database SQLite, upload gambar lokal, kesiapan deploy ke VPS, role access yang diperketat, login activity otomatis, riwayat stok, transaksi yang terhubung ke menu dan stok, SEO metadata, sitemap, serta export laporan ke file .xlsx dan .pdf."
        )
    )
    body.append(heading("1.1 Tujuan Dokumen", 2))
    for item in [
        "Menjelaskan kebutuhan perangkat lunak VibeCMS: F&B Edition versi terbaru.",
        "Menjadi acuan teknis dan fungsional bagi pengembangan, pengujian, deployment, dan presentasi project.",
        "Menyelaraskan requirement awal dengan fitur yang sudah dibangun di frontend, backend, dan database.",
        "Mendokumentasikan perubahan dari rancangan awal seperti MySQL/UploadThing/Vercel menjadi SQLite/upload lokal/VPS-ready.",
    ]:
        body.append(bullet(item))
    body.append(heading("1.2 Scope", 2))
    for item in [
        "Landing page publik untuk menampilkan hero, tentang kami, menu, galeri, testimoni, lokasi, kontak, tombol WhatsApp, dark mode, dan tampilan responsif.",
        "CMS dashboard untuk Admin, Owner, dan Kasir dengan hak akses berbeda.",
        "CRUD konten promosi: menu, galeri, banner, testimoni, pesan masuk, dan pengaturan landing page.",
        "Operasional internal: transaksi pemasukan/pengeluaran, stok, riwayat stok, laporan, export, akun, profil, notifikasi, dan login activity.",
        "Database SQLite dengan Prisma ORM dan data awal melalui seed.",
        "Deploy lokal Windows dan VPS Linux dengan PM2/Nginx.",
    ]:
        body.append(bullet(item))
    body.append(heading("1.3 Definisi, Akronim, dan Singkatan", 2))
    body.append(
        table(
            [
                ["Istilah", "Arti"],
                ["CMS", "Content Management System, sistem untuk mengelola konten dan data operasional."],
                ["CRUD", "Create, Read, Update, Delete."],
                ["CTA", "Call to Action, misalnya tombol Pesan via WhatsApp."],
                ["SQLite", "Database file-based yang digunakan pada implementasi final."],
                ["Prisma", "ORM untuk mengakses database secara type-safe."],
                ["NextAuth", "Library autentikasi yang digunakan untuk login multi-role."],
                ["PM2", "Process manager Node.js untuk menjalankan aplikasi di VPS."],
                ["Nginx", "Reverse proxy untuk mengarahkan domain ke aplikasi Next.js."],
            ]
        )
    )
    body.append(page_break())

    body.extend(section("2. Deskripsi Umum"))
    body.append(heading("2.1 Perspektif Produk", 2))
    body.append(
        paragraph(
            "Produk berbentuk aplikasi web fullstack monorepo berbasis Next.js App Router. Frontend landing page, frontend CMS, backend API, autentikasi, dan integrasi database berada dalam satu project. Sistem dapat dijalankan di localhost untuk development dan di VPS untuk production."
        )
    )
    body.append(heading("2.2 Fungsi Utama Produk", 2))
    for item in [
        "Promosi digital melalui landing page modern, responsif, dan SEO-ready.",
        "Pengelolaan konten tanpa perlu mengubah kode program.",
        "Pencatatan transaksi pemasukan dan pengeluaran.",
        "Transaksi penjualan yang dapat mengambil harga menu otomatis dan mengurangi stok.",
        "Manajemen stok dengan notifikasi stok rendah dan riwayat perubahan.",
        "Dashboard visual berisi summary dan grafik penjualan.",
        "Laporan keuangan periode harian, mingguan, bulanan, dan custom.",
        "Export laporan ke file Excel (.xlsx) dan PDF (.pdf).",
        "Autentikasi multi-role dan pembatasan akses halaman/API.",
        "Upload gambar lokal untuk menu, galeri, banner, dan konten terkait.",
    ]:
        body.append(bullet(item))
    body.append(heading("2.3 Karakteristik Pengguna", 2))
    body.append(
        table(
            [
                ["Pengguna", "Karakteristik", "Kebutuhan Utama"],
                ["Publik/Pelanggan", "Tidak login, memakai browser desktop atau mobile.", "Melihat informasi produk, galeri, testimoni, lokasi, kontak, dan menghubungi WhatsApp."],
                ["Kasir", "Pengguna operasional harian.", "Mencatat transaksi, melihat riwayat sendiri, mengelola stok, dan menerima notifikasi operasional."],
                ["Owner", "Pemilik/pengelola usaha.", "Mengelola konten, melihat laporan, memantau pesan, mengelola landing page, dan mengambil keputusan bisnis."],
                ["Admin", "Pengawas sistem.", "Mengelola akun, memantau login activity, serta memiliki akses luas untuk maintenance."],
            ]
        )
    )
    body.append(heading("2.4 Batasan Produk", 2))
    for item in [
        "Belum mencakup payment gateway atau checkout e-commerce penuh.",
        "Peta lokasi masih berupa informasi lokasi/link, bukan integrasi peta interaktif kompleks.",
        "SQLite cocok untuk deployment sederhana dan VPS kecil; jika skala data sangat besar, migrasi database server seperti PostgreSQL/MySQL dapat dipertimbangkan.",
        "Upload gambar lokal membutuhkan filesystem persisten, sehingga VPS lebih cocok daripada platform serverless.",
        "Fitur laporan keuangan bersifat operasional sederhana, bukan software akuntansi penuh dengan pajak dan jurnal kompleks.",
    ]:
        body.append(bullet(item))

    body.extend(section("3. Ruang Lingkup Implementasi Final"))
    body.append(
        table(
            [
                ["Area", "Status Final"],
                ["Landing Page", "Sudah responsif, memiliki header sticky, active/hover state, dark mode, slider menu/galeri/testimoni, form kontak, form testimoni tamu, WhatsApp CTA, footer 2026, dan sosial media."],
                ["CMS Dashboard", "Sudah memiliki layout dashboard, sidebar responsif, header, dark mode, notifikasi, profil, dan role-based navigation."],
                ["Backend API", "Menggunakan Next.js route handlers untuk auth, menu, galeri, banner, testimoni, transaksi, stok, laporan, upload, notifikasi, pesan, akun, profil, dan site settings."],
                ["Database", "Menggunakan SQLite dengan Prisma ORM dan adapter better-sqlite3."],
                ["Upload Gambar", "Menggunakan endpoint lokal /api/uploads dan penyimpanan file di public/uploads."],
                ["Deployment", "Mendukung localhost Windows dan VPS Linux dengan PM2/Nginx. Panduan deploy sudah dibuat."],
            ]
        )
    )

    body.extend(section("4. Aktor dan Hak Akses"))
    body.append(heading("4.1 Daftar Aktor", 2))
    for item in [
        "Publik: melihat landing page, mengirim pesan, mengirim testimoni, dan membuka WhatsApp.",
        "Kasir: login CMS, melihat dashboard, mencatat transaksi, melihat riwayat, mengelola stok, dan mengubah profil.",
        "Owner: mengelola konten, laporan, pesan masuk, landing page, transaksi, stok, dan profil.",
        "Admin: seluruh akses Owner/Kasir ditambah kelola akun dan login activity.",
    ]:
        body.append(bullet(item))
    body.append(heading("4.2 Matriks Hak Akses", 2))
    body.append(
        table(
            [
                ["Fitur/Halaman", "Admin", "Owner", "Kasir"],
                ["Dashboard", "Ya", "Ya", "Ya"],
                ["Transaksi", "Ya", "Ya", "Ya"],
                ["Riwayat Transaksi", "Ya", "Ya", "Ya, dibatasi data sendiri pada API transaksi"],
                ["Menu", "Ya", "Ya", "Tidak"],
                ["Stok", "Ya", "Ya", "Ya"],
                ["Galeri", "Ya", "Ya", "Tidak"],
                ["Banner", "Ya", "Ya", "Tidak"],
                ["Testimoni", "Ya", "Ya", "Tidak"],
                ["Pesan Masuk", "Ya", "Ya", "Tidak"],
                ["Pengaturan Landing", "Ya", "Ya", "Tidak"],
                ["Laporan dan Export", "Ya", "Ya", "Tidak"],
                ["Kelola Akun", "Ya", "Tidak", "Tidak"],
                ["Login Activity", "Ya", "Tidak", "Tidak"],
                ["Profil dan Preferensi", "Ya", "Ya", "Ya"],
            ]
        )
    )
    body.append(page_break())

    body.extend(section("5. Requirement Fungsional"))
    body.append(heading("5.1 Autentikasi dan Akun", 2))
    body.append(
        table(
            [
                ["ID", "Requirement", "Prioritas"],
                ["FR-AUTH-01", "Sistem harus menyediakan login multi-role dengan username, password, dan role Admin/Owner/Kasir.", "Must"],
                ["FR-AUTH-02", "Password pengguna harus disimpan dalam bentuk hash bcrypt.", "Must"],
                ["FR-AUTH-03", "Sistem harus mencatat login activity otomatis untuk login berhasil dan gagal.", "Must"],
                ["FR-AUTH-04", "Admin harus dapat membuat, membaca, mengubah, dan menghapus akun pengguna CMS.", "Must"],
                ["FR-AUTH-05", "Pengguna harus dapat mengubah profil, password, dan preferensi notifikasi.", "Should"],
            ]
        )
    )
    body.append(heading("5.2 Landing Page Publik", 2))
    body.append(
        table(
            [
                ["ID", "Requirement", "Prioritas"],
                ["FR-LP-01", "Landing page harus menampilkan beranda, tentang kami, menu, galeri, testimoni, lokasi, dan hubungi kami.", "Must"],
                ["FR-LP-02", "Header harus sticky, responsif, memiliki hover state, dan menandai section aktif.", "Must"],
                ["FR-LP-03", "Menu, galeri, dan testimoni harus ditampilkan dalam bentuk slider horizontal yang mudah digunakan.", "Should"],
                ["FR-LP-04", "Sistem harus menyediakan tombol Pesan via WhatsApp pada header dan hero.", "Must"],
                ["FR-LP-05", "Pengunjung harus dapat mengirim pesan melalui form Hubungi Kami.", "Must"],
                ["FR-LP-06", "Pengunjung harus dapat mengisi testimoni melalui form publik.", "Must"],
                ["FR-LP-07", "Landing page harus mendukung mode gelap dan terang.", "Should"],
                ["FR-LP-08", "Landing page harus mengambil data menu, galeri, banner, testimoni, dan setting dari database.", "Must"],
            ]
        )
    )
    body.append(heading("5.3 CMS Konten Promosi", 2))
    body.append(
        table(
            [
                ["ID", "Requirement", "Prioritas"],
                ["FR-CONT-01", "Admin/Owner harus dapat CRUD menu, termasuk nama, harga, deskripsi, gambar utama, gambar tambahan, dan status aktif.", "Must"],
                ["FR-CONT-02", "Admin/Owner harus dapat upload gambar lokal atau memasukkan link gambar.", "Must"],
                ["FR-CONT-03", "Admin/Owner harus dapat CRUD galeri foto/video.", "Must"],
                ["FR-CONT-04", "Admin/Owner harus dapat CRUD banner promo, termasuk tanggal mulai, tanggal berakhir, dan status aktif.", "Must"],
                ["FR-CONT-05", "Admin/Owner harus dapat mengelola testimoni dan status tampil.", "Must"],
                ["FR-CONT-06", "Admin/Owner harus dapat membaca dan mengubah status pesan masuk pelanggan.", "Should"],
                ["FR-CONT-07", "Admin/Owner harus dapat mengubah setting landing page seperti kontak, alamat, sosial media, dan teks promosi.", "Should"],
            ]
        )
    )
    body.append(heading("5.4 Transaksi, Stok, dan Laporan", 2))
    body.append(
        table(
            [
                ["ID", "Requirement", "Prioritas"],
                ["FR-OPS-01", "Sistem harus mencatat transaksi pemasukan dan pengeluaran dengan tanggal, jumlah, metode pembayaran, user pencatat, dan keterangan.", "Must"],
                ["FR-OPS-02", "Jika transaksi pemasukan memilih menu, sistem harus menghitung jumlah otomatis dari harga menu x jumlah item.", "Must"],
                ["FR-OPS-03", "Jika transaksi memakai stok, sistem harus mengurangi stok secara otomatis dan menolak transaksi saat stok tidak cukup.", "Must"],
                ["FR-OPS-04", "Setiap perubahan stok harus dicatat pada StokHistory.", "Must"],
                ["FR-OPS-05", "Sistem harus menampilkan stok rendah melalui notifikasi dan indikator dashboard.", "Should"],
                ["FR-OPS-06", "Sistem harus menghasilkan laporan harian, mingguan, bulanan, dan custom.", "Must"],
                ["FR-OPS-07", "Admin/Owner harus dapat export laporan dalam format .xlsx dan .pdf.", "Must"],
                ["FR-OPS-08", "Kasir hanya dapat melihat data transaksi sesuai pembatasan role yang berlaku.", "Must"],
            ]
        )
    )
    body.append(heading("5.5 Dashboard, Notifikasi, dan SEO", 2))
    body.append(
        table(
            [
                ["ID", "Requirement", "Prioritas"],
                ["FR-DASH-01", "Dashboard harus menampilkan summary pemasukan, pengeluaran, laba/rugi, transaksi terbaru, grafik, dan stok rendah.", "Must"],
                ["FR-NOTIF-01", "CMS harus menyediakan notifikasi yang dapat dibuka dan berisi informasi stok rendah, pesan baru, dan aktivitas relevan.", "Should"],
                ["FR-SEO-01", "Sistem harus menyediakan metadata SEO, robots.txt, dan sitemap.xml.", "Must"],
                ["FR-UI-01", "CMS harus mendukung dark mode dan cursor/button state yang konsisten.", "Should"],
            ]
        )
    )
    body.append(page_break())

    body.extend(section("6. Requirement Non-Fungsional"))
    body.append(
        table(
            [
                ["ID", "Kategori", "Requirement", "Verifikasi"],
                ["NFR-01", "Performance", "Landing page ditargetkan merespons kurang dari 3 detik pada koneksi normal.", "Build production dan uji browser."],
                ["NFR-02", "Responsive", "Landing page dan CMS harus dapat digunakan pada desktop, tablet, dan mobile.", "Uji viewport mobile/tablet/desktop."],
                ["NFR-03", "Security", "Autentikasi memakai session JWT NextAuth dan password bcrypt.", "Review kode auth dan uji login."],
                ["NFR-04", "Authorization", "Halaman dan API wajib memvalidasi role Admin/Owner/Kasir.", "Uji akses antar role."],
                ["NFR-05", "Data Integrity", "Operasi transaksi + stok wajib berjalan atomik dalam database transaction.", "Review API transaksi dan uji stok tidak cukup."],
                ["NFR-06", "Usability", "UI menggunakan bahasa Indonesia, form jelas, tombol konsisten, dan feedback toast/notifikasi.", "Uji penggunaan manual."],
                ["NFR-07", "Maintainability", "Kode menggunakan struktur App Router, komponen reusable, dan Prisma schema sebagai single source of truth.", "Review struktur repo."],
                ["NFR-08", "Portability", "Aplikasi dapat dijalankan di Windows localhost dan VPS Linux.", "Ikuti panduan install/deploy."],
                ["NFR-09", "Backup", "Database SQLite, .env, dan public/uploads harus dapat dibackup manual.", "Simulasi backup dan restore."],
                ["NFR-10", "Compatibility", "Browser target: Chrome, Edge, Firefox, Safari versi modern.", "Uji browser utama."],
                ["NFR-11", "SEO", "Sitemap dan robots tersedia untuk crawler.", "Akses /sitemap.xml dan /robots.txt."],
                ["NFR-12", "Accessibility", "Kontras dan navigasi dasar harus layak digunakan; target WCAG 2.1 AA secara bertahap.", "Audit UI dan keyboard navigation."],
            ]
        )
    )

    body.extend(section("7. Kebutuhan Antarmuka Eksternal"))
    body.append(heading("7.1 User Interface", 2))
    for item in [
        "Landing page memakai visual modern F&B, warna utama oranye/hitam/putih, slider, dark mode, dan layout responsif.",
        "CMS memakai layout dashboard dengan sidebar, header, tabel, form modal/page, chart, card summary, dan toast feedback.",
        "Input gambar harus mendukung URL dan upload lokal dengan preview.",
    ]:
        body.append(bullet(item))
    body.append(heading("7.2 Software Interface", 2))
    body.append(
        table(
            [
                ["Interface", "Deskripsi"],
                ["Next.js Route Handlers", "Backend API untuk CRUD dan integrasi data."],
                ["Prisma Client", "Akses database SQLite."],
                ["NextAuth Credentials", "Login username/password/role."],
                ["Filesystem public/uploads", "Penyimpanan gambar lokal."],
                ["WhatsApp Link", "CTA pesanan melalui format URL WhatsApp."],
                ["Nginx/PM2", "Operasional di VPS production."],
            ]
        )
    )

    body.extend(section("8. Model Data dan Data Dictionary"))
    body.append(heading("8.1 Ringkasan Entitas", 2))
    body.append(
        table(
            [
                ["Entitas", "Fungsi Utama", "Relasi Penting"],
                ["User", "Menyimpan akun CMS dan role.", "Transaksi, LoginActivity, UserSetting, StokHistory."],
                ["Menu", "Menyimpan produk/menu F&B.", "MenuImage dan Transaksi."],
                ["MenuImage", "Menyimpan foto tambahan menu.", "Many-to-one ke Menu."],
                ["Galeri", "Menyimpan media galeri landing page.", "Ditampilkan ke publik."],
                ["Testimoni", "Menyimpan review pelanggan.", "Ditampilkan jika statusTampil true."],
                ["BannerPromo", "Menyimpan banner promosi.", "Ditampilkan jika aktif."],
                ["Transaksi", "Mencatat pemasukan/pengeluaran.", "User, Menu opsional, Stok opsional."],
                ["Stok", "Menyimpan data persediaan.", "StokHistory dan Transaksi."],
                ["StokHistory", "Audit perubahan stok.", "User dan Stok opsional."],
                ["LoginActivity", "Audit login berhasil/gagal.", "User opsional."],
                ["ContactMessage", "Pesan dari form Hubungi Kami.", "Dikelola Admin/Owner."],
                ["SiteSetting", "Setting landing page key-value.", "Dipakai landing page dan CMS setting."],
                ["UserSetting", "Preferensi notifikasi user.", "One-to-one ke User."],
            ]
        )
    )
    body.append(heading("8.2 Data Dictionary", 2))
    body.append(
        table(
            [
                ["Tabel", "Field Utama", "Keterangan"],
                ["User", "id, username, password, namaLengkap, email, role, createdAt", "username unik, role default Kasir, password hash bcrypt."],
                ["Menu", "id, namaMenu, harga, deskripsi, gambarUtama, statusAktif, createdAt, updatedAt", "Data menu yang tampil di CMS dan landing page."],
                ["MenuImage", "id, menuId, urlGambar", "Foto tambahan per menu, cascade delete saat menu dihapus."],
                ["Galeri", "id, urlGambar, keterangan, tipe, createdAt", "Media galeri, tipe default foto."],
                ["Testimoni", "id, namaPelanggan, isi, foto, rating, statusTampil, createdAt", "Review pelanggan dengan rating 1-5."],
                ["BannerPromo", "id, judul, gambar, deskripsi, tanggalMulai, tanggalBerakhir, aktif", "Promo landing page."],
                ["Transaksi", "id, tanggal, tipe, jumlah, keterangan, metodePembayaran, userId, menuId, jumlahItem, stokId, jumlahStokKeluar", "Mencatat pemasukan/pengeluaran dan relasi ke menu/stok."],
                ["Stok", "id, namaBarang, jumlahStok, satuan, hargaBeli, stokMinimal, updatedAt", "Data bahan/produk persediaan."],
                ["StokHistory", "id, stokId, namaBarang, aksi, jumlah, stokSebelum, stokSesudah, keterangan, userId, createdAt", "Audit perubahan stok termasuk penjualan."],
                ["LoginActivity", "id, userId, username, ipAddress, timestamp, status", "Audit login berhasil/gagal."],
                ["ContactMessage", "id, nama, telepon, pesan, status, createdAt", "Pesan publik dari landing page."],
                ["SiteSetting", "key, value, updatedAt", "Konfigurasi fleksibel landing page."],
                ["UserSetting", "id, userId, notifikasiTransaksi, notifikasiStok, notifikasiEmail, updatedAt", "Preferensi notifikasi per pengguna."],
            ]
        )
    )
    body.append(page_break())

    body.extend(section("9. API dan Integrasi FE-BE"))
    body.append(heading("9.1 Daftar Endpoint Utama", 2))
    body.append(
        table(
            [
                ["Endpoint", "Fungsi", "Akses"],
                ["/api/auth/[...nextauth]", "Login/logout/session NextAuth.", "Publik untuk login, session untuk user login."],
                ["/api/menu", "CRUD menu.", "Admin/Owner."],
                ["/api/galeri", "CRUD galeri.", "Admin/Owner."],
                ["/api/banner", "CRUD banner promo.", "Admin/Owner."],
                ["/api/testimoni", "CRUD/moderasi testimoni.", "Admin/Owner."],
                ["/api/public/testimoni", "Submit testimoni dari landing page.", "Publik."],
                ["/api/public/contact", "Submit pesan dari landing page.", "Publik."],
                ["/api/contact-messages", "Kelola pesan masuk.", "Admin/Owner."],
                ["/api/transaksi", "CRUD transaksi dan integrasi menu/stok.", "Admin/Owner/Kasir."],
                ["/api/stok", "CRUD stok.", "Admin/Owner/Kasir."],
                ["/api/stok-history", "Riwayat stok.", "Admin/Owner/Kasir."],
                ["/api/laporan", "Data laporan.", "Admin/Owner."],
                ["/api/laporan/export", "Download .xlsx atau .pdf.", "Admin/Owner."],
                ["/api/uploads", "Upload gambar lokal.", "Admin/Owner."],
                ["/api/notifications", "Notifikasi CMS.", "Admin/Owner/Kasir."],
                ["/api/site-settings", "Setting landing page.", "Admin/Owner."],
                ["/api/akun", "Kelola akun user.", "Admin."],
                ["/api/login-activity", "Riwayat aktivitas login.", "Admin."],
                ["/api/profil", "Data profil dan update user sendiri.", "Admin/Owner/Kasir."],
            ]
        )
    )
    body.append(heading("9.2 Sinkronisasi FE-BE-DB", 2))
    for item in [
        "Landing page membaca data aktif dari database melalui server component/API sehingga perubahan CMS dapat tampil pada publik.",
        "CMS mengirim perubahan data ke API route, API memvalidasi session dan role, lalu menulis ke SQLite melalui Prisma.",
        "Transaksi pemasukan yang memilih menu mengambil harga dari tabel Menu sehingga jumlah tidak perlu diketik manual.",
        "Transaksi yang memakai stok dijalankan dalam database transaction: stok dikurangi, StokHistory dibuat, lalu Transaksi disimpan.",
        "Upload gambar mengembalikan path /uploads/nama-file yang dapat disimpan pada tabel menu/galeri/banner/testimoni.",
        "Export laporan mengambil data transaksi berdasarkan periode lalu membuat file .xlsx atau .pdf secara langsung dari backend.",
    ]:
        body.append(bullet(item))

    body.extend(section("10. Use Case dan Alur Proses"))
    body.append(heading("10.1 Use Case Utama", 2))
    body.append(
        table(
            [
                ["ID", "Use Case", "Aktor", "Hasil"],
                ["UC-01", "Melihat landing page", "Publik", "Publik melihat informasi brand, menu, galeri, testimoni, lokasi, dan kontak."],
                ["UC-02", "Mengirim pesan", "Publik", "Pesan tersimpan sebagai ContactMessage dengan status Baru."],
                ["UC-03", "Mengirim testimoni", "Publik", "Testimoni masuk ke database dan dapat dimoderasi."],
                ["UC-04", "Login CMS", "Admin/Owner/Kasir", "Session dibuat dan login activity dicatat."],
                ["UC-05", "Mengelola menu", "Admin/Owner", "Menu tersimpan dan tampil di landing page jika aktif."],
                ["UC-06", "Mencatat transaksi penjualan", "Admin/Owner/Kasir", "Transaksi tersimpan, jumlah otomatis dari menu, stok berkurang jika dipilih."],
                ["UC-07", "Mengelola stok", "Admin/Owner/Kasir", "Jumlah stok berubah dan riwayat stok tercatat."],
                ["UC-08", "Melihat laporan/export", "Admin/Owner", "Laporan periode tampil dan dapat diunduh .xlsx/.pdf."],
                ["UC-09", "Mengelola akun", "Admin", "Akun CMS dibuat/diubah/dihapus."],
                ["UC-10", "Mengubah pengaturan landing", "Admin/Owner", "Kontak, sosial media, WhatsApp, dan teks landing page berubah."],
            ]
        )
    )
    body.append(heading("10.2 Alur Login CMS", 2))
    for item in [
        "Pengguna membuka /login.",
        "Pengguna memasukkan username, password, dan role.",
        "Sistem mencari user berdasarkan username.",
        "Sistem membandingkan password dengan hash bcrypt.",
        "Sistem memastikan role yang dipilih sesuai role user.",
        "Sistem mencatat LoginActivity dengan status Success atau Failed.",
        "Jika berhasil, pengguna diarahkan ke /dashboard.",
    ]:
        body.append(bullet(item))
    body.append(heading("10.3 Alur Transaksi Penjualan dan Stok", 2))
    for item in [
        "Pengguna membuka menu Transaksi.",
        "Pengguna memilih tipe pemasukan dan dapat memilih menu.",
        "Jika menu dipilih, sistem menghitung jumlah = harga menu x jumlah item.",
        "Jika stok dipilih, sistem mengecek jumlah stok mencukupi.",
        "Sistem menjalankan database transaction untuk mengurangi stok, membuat StokHistory, dan menyimpan Transaksi.",
        "Jika stok tidak cukup, transaksi ditolak dan data stok tidak berubah.",
    ]:
        body.append(bullet(item))

    body.extend(section("11. Arsitektur Sistem dan Technology Stack"))
    body.append(heading("11.1 Arsitektur", 2))
    body.append(
        paragraph(
            "Arsitektur final menggunakan fullstack monorepo. Client mengakses landing page dan CMS melalui browser. Next.js App Router menangani rendering UI dan route handlers. Backend API melakukan validasi session/role, memproses business logic, lalu mengakses SQLite melalui Prisma. File gambar disimpan pada filesystem lokal di public/uploads."
        )
    )
    body.append(heading("11.2 Technology Stack Final", 2))
    body.append(
        table(
            [
                ["Layer", "Teknologi Final", "Catatan"],
                ["Frontend", "Next.js 16.2.7, React 19.2.4, TypeScript", "Landing page dan CMS dashboard."],
                ["Backend", "Next.js Route Handlers", "API dalam satu repo."],
                ["Database", "SQLite", "Sederhana dan mudah deploy untuk project ini."],
                ["ORM", "Prisma 7.8 + @prisma/adapter-better-sqlite3", "Akses database type-safe."],
                ["Authentication", "NextAuth v5 Credentials + bcryptjs", "Login multi-role dan session JWT."],
                ["Styling/UI", "Tailwind CSS 4, shadcn/base-ui pattern, lucide-react, next-themes, sonner, recharts", "UI modern, dark mode, toast, chart."],
                ["Upload", "Local filesystem public/uploads", "Mendukung JPG, PNG, WEBP, GIF maksimal 5 MB."],
                ["Deploy", "VPS + PM2 + Nginx", "Direkomendasikan karena SQLite dan upload lokal perlu filesystem persisten."],
            ]
        )
    )
    body.append(heading("11.3 Environment Variable", 2))
    body.append(
        table(
            [
                ["Variable", "Contoh", "Fungsi"],
                ["DATABASE_URL", "file:./production.db", "Lokasi file database SQLite."],
                ["AUTH_SECRET", "random 32 byte atau lebih", "Secret untuk NextAuth/session."],
                ["AUTH_URL", "http://localhost:3000 atau https://domain.com", "Base URL aplikasi."],
            ]
        )
    )
    body.append(page_break())

    body.extend(section("12. Deployment dan Operasional"))
    body.append(heading("12.1 Localhost Windows", 2))
    for item in [
        "Install Node.js LTS 22 atau 24 dan npm.",
        "Extract ZIP project.",
        "Copy .env.example menjadi .env dan isi DATABASE_URL, AUTH_SECRET, AUTH_URL.",
        "Jalankan npm install.",
        "Jalankan npm run deploy:prepare untuk generate Prisma, migrasi database, seed, dan build.",
        "Jalankan npm run start, lalu buka http://localhost:3000.",
    ]:
        body.append(bullet(item))
    body.append(heading("12.2 VPS Production", 2))
    for item in [
        "Gunakan VPS Ubuntu 22.04/24.04 dengan Node.js LTS.",
        "Upload dan extract ZIP ke /var/www/vibecms-fb-edition.",
        "Buat .env production dengan AUTH_URL sesuai domain.",
        "Jalankan npm install dan npm run deploy:prepare.",
        "Jalankan aplikasi dengan PM2.",
        "Pasang Nginx sebagai reverse proxy dan Certbot untuk HTTPS.",
        "Backup .env, production.db, dan public/uploads secara rutin.",
    ]:
        body.append(bullet(item))
    body.append(heading("12.3 Akun Seed Awal", 2))
    body.append(
        table(
            [
                ["Role", "Username", "Password Awal", "Catatan"],
                ["Admin", "admin", "password123", "Wajib diganti setelah login pertama."],
                ["Owner", "owner", "password123", "Wajib diganti setelah login pertama."],
                ["Kasir", "kasir", "password123", "Wajib diganti setelah login pertama."],
            ]
        )
    )

    body.extend(section("13. Traceability dan Perubahan dari SRS Awal"))
    body.append(heading("13.1 Perubahan Utama", 2))
    body.append(
        table(
            [
                ["Aspek", "SRS Awal", "Implementasi/SRS Terbaru"],
                ["Framework", "Next.js 14", "Next.js 16.2.7 dengan React 19.2.4."],
                ["Database", "MySQL + Prisma ORM", "SQLite + Prisma 7 + adapter better-sqlite3."],
                ["Upload", "UploadThing", "Upload lokal ke public/uploads melalui /api/uploads."],
                ["Deployment", "Vercel + Railway", "Direkomendasikan VPS + PM2 + Nginx karena SQLite/upload lokal butuh filesystem persisten."],
                ["Landing Page", "Konsep landing page promosi", "Sudah termasuk sticky header, active state, dark mode, responsive, slider, contact form, dan testimonial form."],
                ["Hak Akses", "Multi-role umum", "Role access halaman dan API diperketat melalui permissions.ts."],
                ["Login Activity", "Admin memantau aktivitas login", "Login success/failed dicatat otomatis."],
                ["Stok", "Manajemen stok sederhana", "Stok history lengkap dan transaksi penjualan dapat mengurangi stok otomatis."],
                ["Laporan", "Export Excel/PDF", "Backend membuat file .xlsx dan .pdf aktual."],
                ["SEO", "Meta tags, sitemap, alt text", "Metadata, robots.ts, dan sitemap.ts tersedia."],
            ]
        )
    )
    body.append(heading("13.2 Requirement Traceability Matrix", 2))
    body.append(
        table(
            [
                ["Requirement Awal", "Status Terbaru", "Bukti Implementasi"],
                ["Landing page responsif", "Terimplementasi", "src/app/page.tsx, landing-header, landing-slider, CSS responsive."],
                ["CTA WhatsApp", "Terimplementasi", "Link WhatsApp pada header/hero/menu."],
                ["CRUD menu/galeri/testimoni/banner", "Terimplementasi", "Route /api/menu, /api/galeri, /api/testimoni, /api/banner dan halaman CMS terkait."],
                ["Login multi-role", "Terimplementasi", "NextAuth Credentials di src/lib/auth.ts."],
                ["Monitoring aktivitas login", "Terimplementasi", "Model LoginActivity dan /api/login-activity."],
                ["Pencatatan transaksi", "Terimplementasi", "/api/transaksi dan halaman /transaksi."],
                ["Manajemen stok", "Terimplementasi", "/api/stok, /api/stok-history, model StokHistory."],
                ["Laporan laba/rugi", "Terimplementasi", "/api/laporan dan dashboard laporan."],
                ["Export Excel/PDF", "Terimplementasi", "/api/laporan/export menghasilkan .xlsx/.pdf."],
                ["Keamanan role", "Terimplementasi", "permissions.ts untuk PAGE_ACCESS_RULES dan API_ACCESS_RULES."],
                ["SEO sitemap/robots", "Terimplementasi", "src/app/sitemap.ts dan src/app/robots.ts."],
                ["100 pengguna bersamaan", "Target NFR", "Perlu load test khusus untuk bukti performa."],
                ["WCAG 2.1 AA", "Target bertahap", "Perlu audit accessibility formal."],
            ]
        )
    )

    body.extend(section("14. Acceptance Criteria"))
    for item in [
        "Pengguna dapat membuka landing page di desktop, tablet, dan mobile tanpa layout rusak.",
        "Header landing page tetap dapat digunakan saat scroll dan menampilkan state aktif.",
        "Admin, Owner, dan Kasir dapat login sesuai role; role salah harus gagal login dan tercatat.",
        "Admin dapat mengelola akun dan melihat login activity.",
        "Owner/Admin dapat menambah menu dengan gambar lokal dan menu tampil di landing page jika aktif.",
        "Pengunjung dapat mengirim pesan dan testimoni dari landing page.",
        "Kasir dapat mencatat transaksi pemasukan/pengeluaran.",
        "Transaksi penjualan dengan menu menghitung total berdasarkan harga menu.",
        "Transaksi dengan stok mengurangi stok dan membuat riwayat stok.",
        "Transaksi dengan stok tidak cukup harus ditolak.",
        "Owner/Admin dapat melihat laporan periode dan mengunduh .xlsx/.pdf.",
        "Dark mode CMS dan landing page dapat digunakan.",
        "Sitemap dan robots dapat diakses.",
        "Project dapat dijalankan dari ZIP di Windows localhost dan VPS sesuai panduan.",
    ]:
        body.append(bullet(item))

    body.extend(section("15. Risiko, Batasan, dan Mitigasi"))
    body.append(
        table(
            [
                ["Risiko/Batasan", "Dampak", "Mitigasi"],
                ["SQLite dipakai di production sederhana", "Kurang ideal untuk trafik sangat tinggi atau multi-instance.", "Gunakan VPS single instance; migrasi ke PostgreSQL/MySQL jika skala membesar."],
                ["Upload lokal berada di public/uploads", "File bisa hilang jika redeploy tanpa backup.", "Backup public/uploads sebelum update dan gunakan storage eksternal jika skala membesar."],
                ["Belum ada payment gateway", "Pesanan belum dapat dibayar otomatis.", "Tetap gunakan WhatsApp CTA; payment gateway dapat menjadi pengembangan lanjutan."],
                ["Laporan akuntansi masih sederhana", "Belum menggantikan software akuntansi profesional.", "Batasi scope pada pemasukan, pengeluaran, dan laba/rugi operasional."],
                ["Load test belum formal", "Klaim jumlah pengguna bersamaan belum terukur.", "Lakukan load test sebelum production publik skala besar."],
                ["Accessibility belum diaudit formal", "Kepatuhan WCAG perlu pembuktian.", "Lakukan audit keyboard, kontras, label form, dan screen reader."],
            ]
        )
    )

    body.extend(section("16. Glossary"))
    body.append(
        table(
            [
                ["Istilah", "Penjelasan"],
                ["Landing Page", "Halaman publik untuk promosi usaha F&B."],
                ["CMS Dashboard", "Area login untuk mengelola konten dan operasional."],
                ["Role Access", "Pembatasan fitur berdasarkan role pengguna."],
                ["Login Activity", "Catatan login berhasil/gagal untuk audit keamanan."],
                ["Stok History", "Catatan perubahan jumlah stok."],
                ["Site Setting", "Konfigurasi landing page berbentuk key-value."],
                ["Export XLSX/PDF", "Unduhan laporan keuangan dalam format file yang dapat dibuka pengguna."],
                ["VPS", "Server virtual untuk menjalankan aplikasi secara online."],
            ]
        )
    )
    body.append(heading("Penutup", 1))
    body.append(
        paragraph(
            "Dokumen SRS versi terbaru ini menjadi baseline kebutuhan final untuk VibeCMS: F&B Edition per 8 Juni 2026. Dokumen ini menggantikan asumsi teknis awal yang tidak lagi dipakai dan merepresentasikan kondisi sistem yang sudah dibangun pada repository vibecms-fb-edition."
        )
    )

    return body


def document_xml() -> str:
    body = "".join(build_body())
    section_props = (
        '<w:sectPr>'
        '<w:pgSz w:w="11906" w:h="16838"/>'
        '<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" '
        'w:header="708" w:footer="708" w:gutter="0"/>'
        '</w:sectPr>'
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<w:document xmlns:w="{NS_W}" xmlns:r="{NS_R}"><w:body>{body}{section_props}</w:body></w:document>'
    )


def rels_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>'''


def document_rels_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>'''


def content_types_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>'''


def core_xml() -> str:
    now = datetime.now(UTC).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:dcterms="http://purl.org/dc/terms/"
  xmlns:dcmitype="http://purl.org/dc/dcmitype/"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>SRS VibeCMS F&amp;B Edition Terbaru</dc:title>
  <dc:subject>Software Requirements Specification</dc:subject>
  <dc:creator>VIBE CODING</dc:creator>
  <cp:lastModifiedBy>Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">{now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">{now}</dcterms:modified>
</cp:coreProperties>'''


def app_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"
  xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Codex OpenXML Generator</Application>
  <DocSecurity>0</DocSecurity>
  <ScaleCrop>false</ScaleCrop>
  <Company>VIBE CODING</Company>
</Properties>'''


def create_docx() -> Path:
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(OUTPUT_PATH, "w", ZIP_DEFLATED) as docx:
        docx.writestr("[Content_Types].xml", content_types_xml())
        docx.writestr("_rels/.rels", rels_xml())
        docx.writestr("docProps/core.xml", core_xml())
        docx.writestr("docProps/app.xml", app_xml())
        docx.writestr("word/document.xml", document_xml())
        docx.writestr("word/_rels/document.xml.rels", document_rels_xml())
        docx.writestr("word/styles.xml", styles_xml())
    return OUTPUT_PATH


def main() -> None:
    print(create_docx())


if __name__ == "__main__":
    main()
