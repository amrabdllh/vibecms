from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path
from xml.sax.saxutils import escape
import zipfile


PROJECT_DIR = Path(__file__).resolve().parents[1]
WORKSPACE_DIR = PROJECT_DIR.parent
OUTPUT = WORKSPACE_DIR / "VibeCMS_FnB_Project_Documentation_Detail_20260608.docx"

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships"


def xml(text: object) -> str:
    return escape(str(text), {"'": "&apos;", '"': "&quot;"})


def tag(name: str, content: str = "", attrs: str = "") -> str:
    attr = f" {attrs}" if attrs else ""
    return f"<w:{name}{attr}>{content}</w:{name}>"


def run(text: str, bold: bool = False, color: str | None = None, size: int | None = None) -> str:
    props = []
    if bold:
        props.append("<w:b/>")
    if color:
        props.append(f'<w:color w:val="{color}"/>')
    if size:
        props.append(f'<w:sz w:val="{size * 2}"/>')
    rpr = tag("rPr", "".join(props)) if props else ""
    preserve = ' xml:space="preserve"' if text.startswith(" ") or text.endswith(" ") else ""
    return tag("r", f"{rpr}<w:t{preserve}>{xml(text)}</w:t>")


def paragraph(
    text: str = "",
    style: str | None = None,
    bold: bool = False,
    color: str | None = None,
    size: int | None = None,
    align: str | None = None,
) -> str:
    ppr_parts = []
    if style:
        ppr_parts.append(f'<w:pStyle w:val="{style}"/>')
    if align:
        ppr_parts.append(f'<w:jc w:val="{align}"/>')
    ppr = tag("pPr", "".join(ppr_parts)) if ppr_parts else ""
    return tag("p", ppr + run(text, bold=bold, color=color, size=size))


def rich_paragraph(parts: list[tuple[str, bool, str | None]], style: str | None = None, align: str | None = None) -> str:
    ppr_parts = []
    if style:
        ppr_parts.append(f'<w:pStyle w:val="{style}"/>')
    if align:
        ppr_parts.append(f'<w:jc w:val="{align}"/>')
    ppr = tag("pPr", "".join(ppr_parts)) if ppr_parts else ""
    return tag("p", ppr + "".join(run(text, bold=bold, color=color) for text, bold, color in parts))


def bullet(text: str, level: int = 0) -> str:
    indent = "  " * level
    return paragraph(f"{indent}- {text}", style="BodyText")


def heading(level: int, text: str) -> str:
    return paragraph(text, style=f"Heading{level}")


def page_break() -> str:
    return tag("p", tag("r", '<w:br w:type="page"/>'))


def cell(text: str, bold: bool = False, fill: str | None = None) -> str:
    tcpr = ""
    if fill:
        tcpr = tag("tcPr", f'<w:shd w:fill="{fill}"/>')
    return tag("tc", tcpr + paragraph(text, bold=bold, color="FFFFFF" if fill else None))


def table(rows: list[list[str]], header: bool = True) -> str:
    grid_cols = "".join('<w:gridCol w:w="2400"/>' for _ in rows[0])
    tr_xml = []
    for i, row in enumerate(rows):
        is_header = header and i == 0
        tr_xml.append(tag("tr", "".join(cell(value, bold=is_header, fill="FF6A00" if is_header else None) for value in row)))
    tbl_pr = (
        "<w:tblPr>"
        '<w:tblStyle w:val="TableGrid"/>'
        '<w:tblW w:w="0" w:type="auto"/>'
        '<w:tblLook w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/>'
        "</w:tblPr>"
    )
    return tag("tbl", tbl_pr + tag("tblGrid", grid_cols) + "".join(tr_xml))


def section_title(text: str) -> str:
    return paragraph(text, style="Title")


def styles_xml() -> str:
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="{W_NS}">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/><w:sz w:val="22"/></w:rPr>
    <w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:qFormat/>
    <w:rPr><w:b/><w:color w:val="080D1F"/><w:sz w:val="48"/></w:rPr>
    <w:pPr><w:spacing w:before="120" w:after="240"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:rPr><w:b/><w:color w:val="FF6A00"/><w:sz w:val="32"/></w:rPr>
    <w:pPr><w:spacing w:before="360" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:rPr><w:b/><w:color w:val="080D1F"/><w:sz w:val="26"/></w:rPr>
    <w:pPr><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:rPr><w:b/><w:color w:val="172036"/><w:sz w:val="23"/></w:rPr>
    <w:pPr><w:spacing w:before="180" w:after="100"/><w:outlineLvl w:val="2"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="BodyText">
    <w:name w:val="Body Text"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:sz w:val="22"/></w:rPr>
    <w:pPr><w:spacing w:after="90" w:line="276" w:lineRule="auto"/></w:pPr>
  </w:style>
  <w:style w:type="table" w:styleId="TableGrid">
    <w:name w:val="Table Grid"/>
    <w:tblPr>
      <w:tblBorders>
        <w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
      </w:tblBorders>
      <w:tblCellMar>
        <w:top w:w="120" w:type="dxa"/>
        <w:left w:w="120" w:type="dxa"/>
        <w:bottom w:w="120" w:type="dxa"/>
        <w:right w:w="120" w:type="dxa"/>
      </w:tblCellMar>
    </w:tblPr>
  </w:style>
</w:styles>'''


def document_xml(body: str) -> str:
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="{W_NS}" xmlns:r="{R_NS}">
  <w:body>
    {body}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1180" w:bottom="1440" w:left="1180" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>'''


def core_xml() -> str:
    now = datetime.now(UTC).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>Dokumentasi Detail VibeCMS F&amp;B Edition</dc:title>
  <dc:creator>Codex</dc:creator>
  <cp:lastModifiedBy>Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">{now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">{now}</dcterms:modified>
</cp:coreProperties>'''


def app_xml() -> str:
    return '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Codex</Application>
  <DocSecurity>0</DocSecurity>
  <ScaleCrop>false</ScaleCrop>
</Properties>'''


def rels_xml() -> str:
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="{REL_NS}">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>'''


def document_rels_xml() -> str:
    return f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="{REL_NS}">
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


def build_body() -> str:
    parts: list[str] = []

    parts.append(section_title("Dokumentasi Lengkap Project"))
    parts.append(paragraph("VibeCMS: F&B Edition", style="Title"))
    parts.append(paragraph("Landing Page Terintegrasi dengan Content Management System untuk UMKM F&B", bold=True, size=16, align="center"))
    parts.append(paragraph("Implementasi Proyek TI | 2026", align="center"))
    parts.append(paragraph("Versi Dokumen: Detail Final", align="center"))
    parts.append(paragraph("Tanggal Pembuatan: 8 Juni 2026", align="center"))
    parts.append(page_break())

    parts.append(heading(1, "Daftar Isi"))
    for item in [
        "1. Ringkasan Eksekutif",
        "2. Latar Belakang dan Tujuan",
        "3. Ruang Lingkup Project",
        "4. Kesesuaian dengan SRS",
        "5. Aktor dan Hak Akses",
        "6. Fitur Landing Page",
        "7. Fitur CMS dan Backend",
        "8. Transaksi, Stok, dan Laporan",
        "9. Arsitektur Sistem",
        "10. Database dan Model Data",
        "11. API dan Integrasi FE-BE",
        "12. Keamanan dan Audit",
        "13. Upload Gambar Lokal",
        "14. Export Laporan XLSX/PDF",
        "15. SEO dan Kesiapan Publik",
        "16. Deployment dan Operasional",
        "17. Testing dan Verifikasi",
        "18. Risiko dan Mitigasi",
        "19. Demo Script",
        "20. Kesimpulan dan Pengembangan Lanjutan",
    ]:
        parts.append(paragraph(item, style="BodyText"))
    parts.append(page_break())

    parts.append(heading(1, "1. Ringkasan Eksekutif"))
    parts.append(paragraph(
        "VibeCMS: F&B Edition adalah aplikasi web full-stack yang menggabungkan landing page publik dan CMS operasional untuk bisnis makanan dan minuman. Sistem ini dibuat untuk membantu UMKM F&B mengelola promosi digital, konten menu, galeri, testimoni, banner promo, transaksi, stok, dan laporan dalam satu platform yang terintegrasi.",
        style="BodyText",
    ))
    parts.append(paragraph(
        "Project saat ini sudah menggunakan Next.js 16, React 19, Prisma 7, SQLite, NextAuth, Tailwind CSS, dan Recharts. Database memakai SQLite agar deployment sederhana dan mudah dipaketkan dalam ZIP. Upload gambar memakai penyimpanan lokal di public/uploads sehingga cocok untuk VPS atau server Node dengan filesystem permanen.",
        style="BodyText",
    ))
    parts.append(table([
        ["Aspek", "Status Implementasi"],
        ["Landing Page", "Selesai: responsive, dark mode, slider, kontak, form publik"],
        ["CMS Konten", "Selesai: menu, galeri, banner, testimoni, pengaturan landing"],
        ["Operasional", "Selesai: transaksi, stok, riwayat stok, laporan"],
        ["Role Access", "Selesai: Admin, Owner, Kasir dengan pembatasan akses"],
        ["Audit", "Selesai: login activity otomatis dan stok history"],
        ["Deployment", "Selesai: ZIP deploy, .env.example, DEPLOYMENT.md"],
    ]))

    parts.append(heading(1, "2. Latar Belakang dan Tujuan"))
    parts.append(heading(2, "2.1 Latar Belakang"))
    for text in [
        "Banyak pelaku usaha F&B masih mengandalkan media sosial dan promosi mulut ke mulut tanpa memiliki landing page resmi yang profesional.",
        "Pencatatan transaksi dan stok masih sering dilakukan secara manual menggunakan buku atau spreadsheet, sehingga rawan kesalahan dan tidak real-time.",
        "Owner membutuhkan cara yang mudah untuk memperbarui menu, harga, promo, galeri, dan testimoni tanpa bergantung pada developer.",
        "Kasir membutuhkan form operasional yang cepat untuk mencatat pemasukan, pengeluaran, dan perubahan stok.",
    ]:
        parts.append(bullet(text))
    parts.append(heading(2, "2.2 Tujuan"))
    for text in [
        "Membangun landing page F&B yang modern, responsif, dan informatif.",
        "Menyediakan CMS untuk pengelolaan konten promosi dan informasi bisnis.",
        "Menyediakan pencatatan transaksi dan stok sederhana yang bisa dipakai kasir.",
        "Menyediakan laporan keuangan yang dapat diekspor ke file .xlsx dan .pdf.",
        "Menerapkan hak akses berdasarkan role Admin, Owner, dan Kasir.",
        "Menyiapkan project agar mudah dideploy menggunakan ZIP dan SQLite.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "3. Ruang Lingkup Project"))
    parts.append(heading(2, "3.1 Yang Termasuk Scope"))
    for text in [
        "Landing page publik berisi beranda, tentang kami, menu, galeri, testimoni, lokasi, dan hubungi kami.",
        "CMS untuk mengelola menu, galeri, banner, testimoni, pesan masuk, dan pengaturan landing.",
        "Login multi-role dengan NextAuth Credentials.",
        "Dashboard visual berisi ringkasan pemasukan, pengeluaran, laba/rugi, transaksi, dan stok rendah.",
        "Transaksi pemasukan/pengeluaran dengan relasi opsional ke menu dan stok.",
        "Manajemen stok dengan stok minimal dan riwayat perubahan stok.",
        "Export laporan keuangan ke .xlsx dan .pdf.",
        "Upload gambar lokal dan input URL eksternal.",
        "Paket deploy berbentuk ZIP dengan panduan langkah deploy.",
    ]:
        parts.append(bullet(text))
    parts.append(heading(2, "3.2 Yang Tidak Termasuk Scope"))
    for text in [
        "Payment gateway dan checkout e-commerce.",
        "Integrasi akuntansi profesional atau pajak otomatis.",
        "Sistem multi-cabang.",
        "Cloud object storage seperti S3 atau Vercel Blob.",
        "Mapping resep bahan per menu yang sangat detail.",
        "Fitur real-time multi-user berbasis WebSocket.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "4. Kesesuaian dengan SRS"))
    parts.append(paragraph("Secara umum, project sudah memenuhi core SRS: landing page publik, CMS promosi, pencatatan transaksi, stok, laporan, dashboard visual, login multi-role, dan integrasi data CMS ke landing page.", style="BodyText"))
    parts.append(table([
        ["Requirement SRS", "Status", "Keterangan"],
        ["FR-LP1: Hero, tentang, menu, galeri, testimoni, lokasi, kontak", "Selesai", "Semua section tersedia di landing page"],
        ["FR-LP2: CTA WhatsApp", "Selesai", "Tombol pesan via WhatsApp tersedia"],
        ["FR-LP3: Galeri foto/video", "Selesai", "Galeri bisa dikelola dari CMS"],
        ["FR-LP4: Responsive", "Selesai", "Landing page dan CMS responsive"],
        ["FR-CMS1: Login multi-role", "Selesai", "Admin, Owner, Kasir"],
        ["FR-CMS2: CRUD konten promosi", "Selesai", "Menu, galeri, banner, testimoni"],
        ["FR-CMS3: Transaksi harian", "Selesai", "Pemasukan dan pengeluaran"],
        ["FR-CMS4: Manajemen stok", "Selesai", "Termasuk stok rendah dan riwayat stok"],
        ["FR-CMS5: Laporan otomatis", "Selesai", "Harian, mingguan, bulanan, custom"],
        ["FR-CMS6: Dashboard visual", "Selesai", "Chart dan summary tersedia"],
        ["FR-CMS7: Monitoring login", "Selesai", "Login activity otomatis"],
    ]))
    parts.append(heading(2, "4.1 Perubahan dari SRS Awal"))
    parts.append(table([
        ["Area", "SRS Awal", "Implementasi Sekarang", "Alasan"],
        ["Database", "MySQL", "SQLite", "Permintaan terbaru agar database lebih sederhana"],
        ["Upload", "UploadThing", "Local upload public/uploads", "Lebih mudah untuk deploy VPS sederhana"],
        ["Deployment", "Vercel + Railway", "ZIP + VPS/server Node", "SQLite dan upload lokal butuh filesystem permanen"],
        ["Framework", "Next.js 14", "Next.js 16.2.7", "Versi project saat ini"],
        ["Peta", "Alamat statis", "Google Maps embed", "UX landing page lebih informatif"],
        ["Form publik", "CTA WhatsApp", "CTA + form kontak + form testimoni", "Interaksi pelanggan lebih lengkap"],
        ["Export", "Excel/PDF", ".xlsx dan .pdf asli", "Sesuai kebutuhan laporan final"],
    ]))

    parts.append(heading(1, "5. Aktor dan Hak Akses"))
    parts.append(paragraph("Hak akses dibuat di dua lapis: tampilan sidebar menyembunyikan menu yang tidak sesuai role, dan middleware/API tetap memblokir akses langsung berdasarkan role.", style="BodyText"))
    parts.append(table([
        ["Modul", "Admin", "Owner", "Kasir"],
        ["Dashboard", "Bisa", "Bisa", "Bisa"],
        ["Kelola Akun", "Bisa", "Tidak", "Tidak"],
        ["Aktivitas Login", "Bisa", "Tidak", "Tidak"],
        ["Menu/Galeri/Banner", "Bisa", "Bisa", "Tidak"],
        ["Testimoni/Pesan", "Bisa", "Bisa", "Tidak"],
        ["Pengaturan Landing", "Bisa", "Bisa", "Tidak"],
        ["Transaksi", "Bisa", "Bisa", "Bisa"],
        ["Riwayat Transaksi", "Semua", "Semua", "Milik sendiri"],
        ["Stok", "Bisa", "Bisa", "Bisa"],
        ["Laporan", "Bisa", "Bisa", "Tidak"],
    ]))

    parts.append(heading(1, "6. Fitur Landing Page"))
    for text in [
        "Header sticky dengan active state agar pengunjung mudah berpindah section.",
        "Hero section menampilkan brand, headline, CTA WhatsApp, dan promo aktif dari CMS.",
        "Tentang Kami mengambil teks dari pengaturan landing.",
        "Menu ditampilkan dalam slider horizontal agar tidak terlalu panjang ke bawah.",
        "Galeri dan testimoni juga memakai slider agar tampilan lebih ringkas.",
        "Lokasi memakai Google Maps embed dan informasi alamat/jam operasional.",
        "Hubungi Kami memiliki form pesan dan form testimoni tamu.",
        "Footer berisi copyright 2026, brand, Instagram, dan TikTok.",
        "Dark mode tersedia dan landing page responsive untuk desktop, tablet, dan mobile.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "7. Fitur CMS dan Backend"))
    parts.append(heading(2, "7.1 Dashboard"))
    for text in [
        "Menampilkan pemasukan hari ini, pengeluaran hari ini, laba/rugi, stok rendah, dan total transaksi.",
        "Menampilkan chart pemasukan/pengeluaran dan transaksi terbaru.",
        "Data dashboard untuk Kasir dibatasi sesuai data transaksi miliknya.",
    ]:
        parts.append(bullet(text))
    parts.append(heading(2, "7.2 Konten Promosi"))
    parts.append(table([
        ["Modul", "Fungsi Utama"],
        ["Menu", "CRUD menu, harga, deskripsi, gambar utama, status aktif"],
        ["Galeri", "Kelola gambar/video, keterangan, dan tipe media"],
        ["Banner", "Kelola banner promo, tanggal mulai/berakhir, dan status aktif"],
        ["Testimoni", "Kelola nama pelanggan, isi review, rating, foto, dan status tampil"],
        ["Pesan Masuk", "Kelola pesan dari form kontak publik"],
        ["Pengaturan Landing", "Kelola brand, hero, tentang kami, kontak, lokasi, sosial media"],
    ]))
    parts.append(heading(2, "7.3 Upload Gambar"))
    for text in [
        "Field gambar di CMS bisa menggunakan upload lokal atau URL eksternal.",
        "Endpoint upload adalah /api/uploads.",
        "File gambar disimpan ke public/uploads.",
        "Format yang diterima: JPG, PNG, WEBP, GIF.",
        "Ukuran maksimal gambar: 5 MB.",
        "Upload memerlukan session login dan dibatasi untuk Admin/Owner.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "8. Transaksi, Stok, dan Laporan"))
    parts.append(heading(2, "8.1 Transaksi"))
    for text in [
        "Transaksi memiliki tipe pemasukan atau pengeluaran.",
        "Pemasukan dapat dihubungkan ke menu yang dijual.",
        "Jika menu dipilih, jumlah transaksi dihitung otomatis dari harga menu dikali jumlah item.",
        "Transaksi dapat memilih stok yang dikurangi otomatis.",
        "Jika stok tidak mencukupi, transaksi ditolak.",
        "Jika transaksi penjualan dihapus, stok dikembalikan dan riwayat stok dibuat.",
    ]:
        parts.append(bullet(text))
    parts.append(heading(2, "8.2 Stok"))
    parts.append(table([
        ["Aksi", "Dampak ke Stok", "Dampak ke Riwayat"],
        ["Buat barang", "Menambah item stok baru", "Mencatat aksi buat"],
        ["Tambah stok", "Jumlah stok bertambah", "Mencatat stok sebelum dan sesudah"],
        ["Kurangi stok", "Jumlah stok berkurang", "Mencatat stok sebelum dan sesudah"],
        ["Penjualan", "Stok keluar otomatis", "Mencatat aksi penjualan"],
        ["Hapus transaksi", "Stok dikembalikan", "Mencatat rollback stok"],
        ["Hapus barang", "Barang dihapus", "Mencatat aksi hapus"],
    ]))
    parts.append(heading(2, "8.3 Laporan"))
    for text in [
        "Laporan mendukung periode harian, mingguan, bulanan, dan custom range.",
        "Laporan menampilkan total pemasukan, pengeluaran, laba/rugi, grafik, dan detail transaksi.",
        "Export tersedia dalam format .xlsx asli dan .pdf asli.",
        "Endpoint export adalah /api/laporan/export.",
        "Akses laporan dan export dibatasi untuk Admin/Owner.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "9. Arsitektur Sistem"))
    parts.append(table([
        ["Layer", "Teknologi", "Peran"],
        ["Client", "Browser", "Mengakses landing page dan CMS"],
        ["Frontend", "Next.js App Router + React", "UI landing page dan dashboard"],
        ["Backend", "Next.js API Routes", "CRUD, upload, auth-protected endpoints, export"],
        ["Auth", "NextAuth Credentials", "Login multi-role dan session JWT"],
        ["ORM", "Prisma", "Query database dan migration"],
        ["Database", "SQLite", "Menyimpan data konten, transaksi, stok, user, audit"],
        ["Storage", "public/uploads", "Menyimpan gambar lokal dari CMS"],
        ["Visualization", "Recharts", "Grafik dashboard dan laporan"],
    ]))
    parts.append(heading(2, "9.1 Alur Data Umum"))
    for text in [
        "Pengunjung membuka landing page.",
        "Landing page mengambil data menu, galeri, testimoni, banner, dan site settings dari SQLite melalui Prisma.",
        "Admin/Owner/Kasir login ke CMS menggunakan NextAuth.",
        "CMS memanggil API routes untuk CRUD data.",
        "API routes membaca session, mengecek role, memvalidasi input, lalu menyimpan data ke SQLite.",
        "Perubahan konten CMS langsung memengaruhi data yang tampil di landing page.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "10. Database dan Model Data"))
    parts.append(table([
        ["Model", "Fungsi"],
        ["User", "Menyimpan akun Admin, Owner, Kasir"],
        ["UserSetting", "Menyimpan preferensi notifikasi user"],
        ["LoginActivity", "Menyimpan log login success/failed"],
        ["Menu", "Menyimpan data menu F&B"],
        ["MenuImage", "Menyimpan foto tambahan menu"],
        ["Galeri", "Menyimpan foto/video galeri"],
        ["Testimoni", "Menyimpan review pelanggan"],
        ["BannerPromo", "Menyimpan promo aktif untuk landing page"],
        ["Transaksi", "Menyimpan pemasukan/pengeluaran dan relasi menu/stok"],
        ["Stok", "Menyimpan persediaan barang"],
        ["StokHistory", "Menyimpan audit perubahan stok"],
        ["ContactMessage", "Menyimpan pesan dari form publik"],
        ["SiteSetting", "Menyimpan pengaturan teks landing page"],
    ]))
    parts.append(heading(2, "10.1 Migration Terbaru"))
    for text in [
        "20260604150000_login_activity_username_optional_user: menyesuaikan LoginActivity agar bisa mencatat login gagal untuk username yang tidak dikenal.",
        "20260604151000_add_stok_history: menambahkan tabel StokHistory.",
        "20260604152000_link_transaksi_menu_stok: menambahkan relasi transaksi ke menu dan stok.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "11. API dan Integrasi FE-BE"))
    parts.append(table([
        ["Endpoint", "Fungsi", "Akses"],
        ["/api/menu", "CRUD menu dan daftar menu untuk transaksi", "GET semua role, write Admin/Owner"],
        ["/api/galeri", "CRUD galeri", "Admin/Owner"],
        ["/api/banner", "CRUD banner promo", "Admin/Owner"],
        ["/api/testimoni", "CRUD/moderasi testimoni", "Admin/Owner"],
        ["/api/contact-messages", "Kelola pesan masuk", "Admin/Owner"],
        ["/api/site-settings", "Pengaturan landing page", "Admin/Owner"],
        ["/api/transaksi", "Pencatatan transaksi", "Semua role, Kasir scoped"],
        ["/api/stok", "CRUD dan update stok", "Semua role"],
        ["/api/stok-history", "Riwayat stok", "Semua role"],
        ["/api/login-activity", "Audit login", "Admin"],
        ["/api/laporan/export", "Export XLSX/PDF", "Admin/Owner"],
        ["/api/uploads", "Upload gambar lokal", "Admin/Owner"],
        ["/api/public/contact", "Form kontak publik", "Publik"],
        ["/api/public/testimoni", "Form testimoni publik", "Publik"],
    ]))

    parts.append(heading(1, "12. Keamanan dan Audit"))
    for text in [
        "Password disimpan menggunakan bcrypt hash.",
        "Session menggunakan NextAuth JWT strategy.",
        "Middleware membatasi route dashboard dan API berdasarkan role.",
        "Admin-only routes seperti /akun dan /api/akun dibatasi untuk Admin.",
        "Kasir hanya dapat melihat transaksi miliknya sendiri.",
        "Login success dan failed dicatat otomatis ke LoginActivity.",
        "StokHistory mencatat semua perubahan stok penting.",
        "Robots.txt menutup API dan dashboard dari crawler.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "13. Upload Gambar Lokal"))
    parts.append(paragraph("Upload gambar lokal dibuat untuk menjawab kebutuhan CMS agar user tidak harus selalu menggunakan link gambar eksternal. File upload disimpan ke public/uploads dan path relatifnya disimpan ke database.", style="BodyText"))
    parts.append(table([
        ["Aspek", "Detail"],
        ["Endpoint", "/api/uploads"],
        ["Metode", "POST multipart/form-data"],
        ["Input", "file"],
        ["Format", "JPG, PNG, WEBP, GIF"],
        ["Ukuran Maksimal", "5 MB"],
        ["Output", "/uploads/nama-file.ext"],
        ["Penyimpanan", "public/uploads"],
        ["Catatan Deploy", "Harus dibackup bersama database"],
    ]))

    parts.append(heading(1, "14. Export Laporan XLSX/PDF"))
    for text in [
        "Export .xlsx dibuat sebagai file spreadsheet OpenXML asli.",
        "Export .pdf dibuat sebagai file PDF sederhana berisi ringkasan dan detail transaksi.",
        "Tombol Export .xlsx dan Export .pdf tersedia pada halaman Laporan.",
        "Endpoint export melakukan pengecekan session dan role.",
        "Periode export mengikuti filter laporan: harian, mingguan, bulanan, atau custom.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "15. SEO dan Kesiapan Publik"))
    for text in [
        "Metadata utama sudah diganti dari default Next.js menjadi VibeCMS F&B Edition.",
        "HTML lang sudah menggunakan id.",
        "Open Graph metadata disiapkan untuk preview link.",
        "Sitemap tersedia di /sitemap.xml.",
        "Robots tersedia di /robots.txt.",
        "Dashboard dan API ditandai disallow pada robots.txt.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "16. Deployment dan Operasional"))
    parts.append(heading(2, "16.1 Isi ZIP Deploy"))
    parts.append(table([
        ["Masuk ZIP", "Tidak Masuk ZIP"],
        ["Source code", "node_modules"],
        ["package.json dan package-lock.json", ".next"],
        ["Prisma schema dan migrations", ".env"],
        [".env.example", "dev.db"],
        ["DEPLOYMENT.md", "file log/cache"],
        ["public/uploads/.gitkeep", "database development lokal"],
    ]))
    parts.append(heading(2, "16.2 Langkah Deploy"))
    for text in [
        "Extract ZIP deploy.",
        "Masuk ke folder project: cd vibecms-fb-edition.",
        "Buat file .env dari .env.example.",
        "Edit DATABASE_URL, AUTH_SECRET, dan AUTH_URL.",
        "Jalankan npm install.",
        "Jalankan npm run deploy:prepare.",
        "Jalankan npm run start.",
        "Buka http://localhost:3000 atau domain production.",
    ]:
        parts.append(bullet(text))
    parts.append(heading(2, "16.3 Rekomendasi Hosting"))
    parts.append(paragraph("Karena project menggunakan SQLite dan upload lokal, deployment paling cocok adalah VPS atau server Node biasa dengan filesystem permanen. VS Code hanya editor dan alat remote, bukan hosting. Vercel kurang cocok tanpa perubahan tambahan karena SQLite dan public/uploads tidak ideal untuk storage permanen di serverless.", style="BodyText"))
    parts.append(heading(2, "16.4 Backup"))
    for text in [
        "Backup file production.db.",
        "Backup file .env.",
        "Backup folder public/uploads.",
        "Backup konfigurasi Nginx/PM2 jika menggunakan VPS.",
        "Sebelum redeploy, pastikan database dan upload folder tidak tertimpa.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "17. Testing dan Verifikasi"))
    parts.append(table([
        ["Pengujian", "Status", "Catatan"],
        ["Prisma generate", "Sukses", "Client Prisma berhasil dibuat"],
        ["Prisma migrate", "Sukses", "Migration SQLite diterapkan"],
        ["npm run lint", "Sukses", "0 error, masih ada warning unused error lama"],
        ["npm run build", "Sukses", "Production build berhasil"],
        ["ZIP deploy", "Sukses", "File penting masuk, file sensitif tidak ikut"],
        ["PPTX dokumentasi", "Sukses", "Deck presentasi detail sudah dibuat"],
    ]))

    parts.append(heading(1, "18. Risiko dan Mitigasi"))
    parts.append(table([
        ["Risiko", "Dampak", "Mitigasi"],
        ["SQLite di serverless", "Database tidak permanen", "Deploy di VPS atau pindah ke DB hosted"],
        ["Upload lokal hilang", "Gambar tidak tampil", "Backup public/uploads"],
        ["AUTH_SECRET bocor", "Session tidak aman", "Simpan di .env dan jangan commit"],
        ["Stok otomatis belum berbasis resep", "Pengurangan bahan belum detail", "Tambahkan mapping resep per menu"],
        ["Traffic membesar", "SQLite bisa jadi bottleneck", "Upgrade ke PostgreSQL/MySQL"],
        ["Domain/HTTPS salah konfigurasi", "Auth dan SEO bermasalah", "Set AUTH_URL dan SSL dengan benar"],
    ]))

    parts.append(heading(1, "19. Demo Script"))
    for text in [
        "Buka landing page, tunjukkan hero, slider menu, galeri, testimoni, lokasi, dan form.",
        "Login sebagai Admin, buka dashboard dan halaman Kelola Akun.",
        "Tunjukkan aktivitas login terbaru.",
        "Tambah atau edit menu/banner/galeri menggunakan upload gambar lokal.",
        "Refresh landing page untuk menunjukkan sinkronisasi CMS ke publik.",
        "Login sebagai Kasir, catat transaksi pemasukan dengan memilih menu dan stok keluar.",
        "Buka halaman Stok dan tunjukkan riwayat perubahan stok.",
        "Buka Laporan, pilih periode, lalu export .xlsx dan .pdf.",
        "Tunjukkan perbedaan akses Kasir dengan Owner/Admin.",
    ]:
        parts.append(bullet(text))

    parts.append(heading(1, "20. Kesimpulan dan Pengembangan Lanjutan"))
    parts.append(paragraph(
        "VibeCMS: F&B Edition sudah berkembang menjadi aplikasi full-stack yang mencakup landing page, CMS, transaksi, stok, laporan, role access, audit login, upload gambar lokal, export file, SEO dasar, dan paket deploy. Sistem ini sesuai untuk kebutuhan UMKM F&B skala kecil-menengah dan dapat dijalankan dengan deployment sederhana menggunakan VPS dan SQLite.",
        style="BodyText",
    ))
    parts.append(heading(2, "20.1 Pengembangan Lanjutan"))
    for text in [
        "Menambahkan mapping resep bahan per menu agar stok otomatis lebih presisi.",
        "Mengganti upload lokal ke object storage jika ingin deploy serverless.",
        "Mengganti SQLite ke PostgreSQL/MySQL jika traffic dan data semakin besar.",
        "Menambahkan notifikasi WhatsApp/email untuk transaksi atau stok rendah.",
        "Menambahkan analytics pengunjung landing page dan conversion WhatsApp.",
        "Menambahkan permission matrix yang lebih granular per aksi.",
    ]:
        parts.append(bullet(text))

    parts.append(page_break())
    parts.append(heading(1, "Lampiran A: Akun Login Awal"))
    parts.append(table([
        ["Role", "Username", "Password Awal", "Catatan"],
        ["Admin", "admin", "password123", "Segera ganti setelah deploy"],
        ["Owner", "owner", "password123", "Segera ganti setelah deploy"],
        ["Kasir", "kasir", "password123", "Segera ganti setelah deploy"],
    ]))
    parts.append(heading(1, "Lampiran B: File Penting"))
    parts.append(table([
        ["File/Folder", "Fungsi"],
        ["DEPLOYMENT.md", "Panduan deploy project"],
        [".env.example", "Template environment variable"],
        ["prisma/schema.prisma", "Schema database Prisma"],
        ["prisma/migrations", "Riwayat migration database"],
        ["prisma/seed.mjs", "Seed akun awal dan data contoh"],
        ["public/uploads", "Folder upload gambar lokal"],
        ["src/app/api", "Backend API routes"],
        ["src/app/page.tsx", "Landing page publik"],
        ["src/app/(dashboard)", "Halaman CMS/dashboard"],
    ]))

    return "\n".join(parts)


def create_docx() -> None:
    if OUTPUT.exists():
        OUTPUT.unlink()

    with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", content_types_xml())
        z.writestr("_rels/.rels", rels_xml())
        z.writestr("docProps/core.xml", core_xml())
        z.writestr("docProps/app.xml", app_xml())
        z.writestr("word/document.xml", document_xml(build_body()))
        z.writestr("word/_rels/document.xml.rels", document_rels_xml())
        z.writestr("word/styles.xml", styles_xml())


def main() -> None:
    create_docx()
    print(OUTPUT)


if __name__ == "__main__":
    main()
