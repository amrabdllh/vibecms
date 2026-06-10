from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape
import zipfile


EMU_PER_INCH = 914400
SLIDE_W = 12192000
SLIDE_H = 6858000

NS_P = "http://schemas.openxmlformats.org/presentationml/2006/main"
NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main"
NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS_REL = "http://schemas.openxmlformats.org/package/2006/relationships"

PROJECT_DIR = Path(__file__).resolve().parents[1]
WORKSPACE_DIR = PROJECT_DIR.parent
OUTPUT = WORKSPACE_DIR / "VibeCMS_FnB_Project_Presentation_20260604.pptx"

COLORS = {
    "navy": "080D1F",
    "navy2": "10182D",
    "navy3": "172036",
    "orange": "FF6A00",
    "orange2": "FF8A1D",
    "white": "FFFFFF",
    "muted": "CBD5E1",
    "slate": "475569",
    "light": "F8FAFC",
    "soft": "E2E8F0",
    "green": "22C55E",
}


def emu(inches: float) -> int:
    return int(inches * EMU_PER_INCH)


def xml(text: str) -> str:
    return escape(text, {"'": "&apos;", '"': "&quot;"})


def rgb(color: str) -> str:
    return f'<a:solidFill><a:srgbClr val="{color}"/></a:solidFill>'


def no_line() -> str:
    return "<a:ln><a:noFill/></a:ln>"


def line(color: str, width: int = 12700) -> str:
    return f'<a:ln w="{width}">{rgb(color)}</a:ln>'


def xfrm(x: int, y: int, w: int, h: int) -> str:
    return (
        "<a:xfrm>"
        f'<a:off x="{x}" y="{y}"/>'
        f'<a:ext cx="{w}" cy="{h}"/>'
        "</a:xfrm>"
    )


def text_run(
    text: str,
    size: int,
    color: str,
    bold: bool = False,
    font: str = "Aptos",
) -> str:
    b = ' b="1"' if bold else ""
    return (
        "<a:r>"
        f'<a:rPr lang="id-ID" sz="{size * 100}"{b}>'
        f"{rgb(color)}"
        f'<a:latin typeface="{font}"/>'
        "</a:rPr>"
        f"<a:t>{xml(text)}</a:t>"
        "</a:r>"
    )


class Slide:
    def __init__(self, bg: str = COLORS["navy"]):
        self.bg = bg
        self.items: list[str] = []
        self.rels: list[tuple[str, str, str]] = []
        self.shape_id = 2

    def next_id(self) -> int:
        current = self.shape_id
        self.shape_id += 1
        return current

    def rect(
        self,
        x: int,
        y: int,
        w: int,
        h: int,
        fill: str,
        radius: bool = True,
        border: str | None = None,
        opacity: int | None = None,
    ) -> None:
        sid = self.next_id()
        geom = "roundRect" if radius else "rect"
        fill_xml = (
            f'<a:solidFill><a:srgbClr val="{fill}"><a:alpha val="{opacity}"/></a:srgbClr></a:solidFill>'
            if opacity
            else rgb(fill)
        )
        border_xml = line(border) if border else no_line()
        self.items.append(
            "<p:sp>"
            "<p:nvSpPr>"
            f'<p:cNvPr id="{sid}" name="Shape {sid}"/>'
            "<p:cNvSpPr/>"
            "<p:nvPr/>"
            "</p:nvSpPr>"
            f"<p:spPr>{xfrm(x, y, w, h)}"
            f'<a:prstGeom prst="{geom}"><a:avLst/></a:prstGeom>'
            f"{fill_xml}{border_xml}</p:spPr>"
            "</p:sp>"
        )

    def text(
        self,
        x: int,
        y: int,
        w: int,
        h: int,
        lines: list[str],
        size: int = 24,
        color: str = COLORS["white"],
        bold: bool = False,
        align: str = "l",
        font: str = "Aptos",
        inset: int = 0,
        spacing: int = 100,
    ) -> None:
        sid = self.next_id()
        paragraphs = []
        for line_text in lines:
            paragraphs.append(
                "<a:p>"
                f'<a:pPr algn="{align}" spcBef="{spacing}" spcAft="{spacing}"/>'
                f"{text_run(line_text, size, color, bold, font)}"
                f'<a:endParaRPr lang="id-ID" sz="{size * 100}"/>'
                "</a:p>"
            )
        self.items.append(
            "<p:sp>"
            "<p:nvSpPr>"
            f'<p:cNvPr id="{sid}" name="Text {sid}"/>'
            '<p:cNvSpPr txBox="1"/>'
            "<p:nvPr/>"
            "</p:nvSpPr>"
            f"<p:spPr>{xfrm(x, y, w, h)}"
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
            "<a:noFill/>"
            f"{no_line()}</p:spPr>"
            "<p:txBody>"
            f'<a:bodyPr wrap="square" anchor="t" lIns="{inset}" tIns="{inset}" rIns="{inset}" bIns="{inset}"/>'
            "<a:lstStyle/>"
            f"{''.join(paragraphs)}"
            "</p:txBody>"
            "</p:sp>"
        )

    def rich_text(
        self,
        x: int,
        y: int,
        w: int,
        h: int,
        runs: list[tuple[str, str, bool]],
        size: int = 58,
        align: str = "l",
        font: str = "Aptos Display",
    ) -> None:
        sid = self.next_id()
        run_xml = "".join(
            text_run(text, size, color, bold, font)
            for text, color, bold in runs
        )
        self.items.append(
            "<p:sp>"
            "<p:nvSpPr>"
            f'<p:cNvPr id="{sid}" name="Title {sid}"/>'
            '<p:cNvSpPr txBox="1"/>'
            "<p:nvPr/>"
            "</p:nvSpPr>"
            f"<p:spPr>{xfrm(x, y, w, h)}"
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
            "<a:noFill/>"
            f"{no_line()}</p:spPr>"
            "<p:txBody>"
            '<a:bodyPr wrap="square" anchor="t"/>'
            "<a:lstStyle/>"
            f'<a:p><a:pPr algn="{align}"/>{run_xml}</a:p>'
            "</p:txBody>"
            "</p:sp>"
        )

    def picture(
        self,
        media_id: int,
        rel_id: str,
        name: str,
        x: int,
        y: int,
        w: int,
        h: int,
    ) -> None:
        sid = self.next_id()
        self.rels.append((rel_id, "image", f"../media/image{media_id}{Path(name).suffix.lower()}"))
        self.items.append(
            "<p:pic>"
            "<p:nvPicPr>"
            f'<p:cNvPr id="{sid}" name="{xml(name)}"/>'
            '<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>'
            "<p:nvPr/>"
            "</p:nvPicPr>"
            "<p:blipFill>"
            f'<a:blip r:embed="{rel_id}"/>'
            "<a:stretch><a:fillRect/></a:stretch>"
            "</p:blipFill>"
            f"<p:spPr>{xfrm(x, y, w, h)}"
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
            "</p:spPr>"
            "</p:pic>"
        )

    def footer(self, slide_no: int) -> None:
        self.text(
            emu(0.55),
            emu(7.04),
            emu(5.5),
            emu(0.25),
            ["VibeCMS F&B Edition | 2026"],
            size=8,
            color=COLORS["muted"],
        )
        self.text(
            emu(12.0),
            emu(7.04),
            emu(0.75),
            emu(0.25),
            [str(slide_no).zfill(2)],
            size=8,
            color=COLORS["muted"],
            align="r",
        )

    def xml(self) -> str:
        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            f'<p:sld xmlns:a="{NS_A}" xmlns:r="{NS_R}" xmlns:p="{NS_P}">'
            "<p:cSld>"
            "<p:bg><p:bgPr>"
            f"{rgb(self.bg)}"
            "<a:effectLst/>"
            "</p:bgPr></p:bg>"
            "<p:spTree>"
            "<p:nvGrpSpPr>"
            '<p:cNvPr id="1" name=""/>'
            "<p:cNvGrpSpPr/>"
            "<p:nvPr/>"
            "</p:nvGrpSpPr>"
            "<p:grpSpPr>"
            "<a:xfrm>"
            '<a:off x="0" y="0"/>'
            '<a:ext cx="0" cy="0"/>'
            '<a:chOff x="0" y="0"/>'
            '<a:chExt cx="0" cy="0"/>'
            "</a:xfrm>"
            "</p:grpSpPr>"
            f"{''.join(self.items)}"
            "</p:spTree>"
            "</p:cSld>"
            "<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>"
            "</p:sld>"
        )


def get_image_size(path: Path) -> tuple[int, int] | None:
    data = path.read_bytes()
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")
    if data.startswith(b"\xff\xd8"):
        index = 2
        while index < len(data):
            while index < len(data) and data[index] == 0xFF:
                index += 1
            marker = data[index]
            index += 1
            if marker in (0xD8, 0xD9):
                continue
            length = int.from_bytes(data[index:index + 2], "big")
            if marker in (0xC0, 0xC1, 0xC2, 0xC3):
                height = int.from_bytes(data[index + 3:index + 5], "big")
                width = int.from_bytes(data[index + 5:index + 7], "big")
                return width, height
            index += length
    return None


def fit_image(path: Path, x: int, y: int, w: int, h: int) -> tuple[int, int, int, int]:
    size = get_image_size(path)
    if not size:
        return x, y, w, h
    img_w, img_h = size
    scale = min(w / img_w, h / img_h)
    new_w = int(img_w * scale)
    new_h = int(img_h * scale)
    return x + (w - new_w) // 2, y + (h - new_h) // 2, new_w, new_h


def card(slide: Slide, x: float, y: float, w: float, h: float, title: str, body: list[str]) -> None:
    slide.rect(emu(x), emu(y), emu(w), emu(h), COLORS["navy2"], border="26324A")
    slide.text(emu(x + 0.18), emu(y + 0.18), emu(w - 0.36), emu(0.32), [title], size=15, color=COLORS["white"], bold=True)
    slide.text(emu(x + 0.18), emu(y + 0.62), emu(w - 0.36), emu(h - 0.72), body, size=11, color=COLORS["muted"], spacing=40)


def title_slide() -> Slide:
    s = Slide(COLORS["navy"])
    s.rect(emu(-0.3), emu(-0.3), emu(4.0), emu(4.0), COLORS["orange"], opacity=18000)
    s.rect(emu(9.8), emu(4.8), emu(4.2), emu(2.2), COLORS["orange"], opacity=15000)
    s.rect(emu(0.72), emu(0.58), emu(0.56), emu(0.56), COLORS["orange"])
    s.text(emu(1.42), emu(0.66), emu(4.0), emu(0.38), ["VibeCMS"], size=18, color=COLORS["white"], bold=True)
    s.text(emu(0.78), emu(1.76), emu(3.4), emu(0.32), ["PRESENTASI PROJEK"], size=11, color=COLORS["orange"], bold=True)
    s.rich_text(
        emu(0.75),
        emu(2.15),
        emu(8.5),
        emu(1.6),
        [
            ("VibeCMS: ", COLORS["white"], True),
            ("F&B Edition", COLORS["orange"], True),
        ],
        size=54,
    )
    s.text(
        emu(0.78),
        emu(3.72),
        emu(6.9),
        emu(0.82),
        ["CMS dan landing page modern untuk bisnis makanan dan minuman, dengan backend Next.js, Prisma, dan SQLite."],
        size=19,
        color=COLORS["muted"],
    )
    s.rect(emu(0.78), emu(5.22), emu(2.0), emu(0.44), COLORS["white"])
    s.text(emu(0.94), emu(5.34), emu(1.7), emu(0.22), ["Next.js 16"], size=10, color=COLORS["navy"], bold=True)
    s.rect(emu(3.0), emu(5.22), emu(1.55), emu(0.44), COLORS["white"])
    s.text(emu(3.15), emu(5.34), emu(1.25), emu(0.22), ["SQLite"], size=10, color=COLORS["navy"], bold=True)
    s.rect(emu(4.78), emu(5.22), emu(2.0), emu(0.44), COLORS["white"])
    s.text(emu(4.93), emu(5.34), emu(1.7), emu(0.22), ["Deploy Ready"], size=10, color=COLORS["navy"], bold=True)
    s.text(emu(0.78), emu(6.72), emu(6.0), emu(0.32), ["Implementasi Proyek TI | 2026"], size=10, color=COLORS["muted"])
    return s


def build_slides(images: dict[str, Path]) -> tuple[list[Slide], dict[int, Path]]:
    media: dict[int, Path] = {}
    next_media_id = 1

    slides: list[Slide] = [title_slide()]

    def add_picture(slide: Slide, key: str, x: float, y: float, w: float, h: float) -> None:
        nonlocal next_media_id
        path = images.get(key)
        if not path or not path.exists():
            return
        media_id = next_media_id
        next_media_id += 1
        media[media_id] = path
        px, py, pw, ph = fit_image(path, emu(x), emu(y), emu(w), emu(h))
        slide.picture(media_id, f"rId{len(slide.rels) + 2}", path.name, px, py, pw, ph)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["01 | Latar Belakang"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(7.5), emu(0.9), ["Masalah yang ingin diselesaikan"], size=35, color=COLORS["white"], bold=True, font="Aptos Display")
    card(s, 0.72, 2.2, 3.75, 2.2, "Operasional manual", ["- Menu, banner, galeri, dan testimoni sulit diperbarui cepat.", "- Data transaksi dan stok tersebar di banyak catatan."])
    card(s, 4.8, 2.2, 3.75, 2.2, "Landing page statis", ["- Konten publik tidak otomatis sinkron dengan CMS.", "- Promo dan menu terbaru butuh edit manual di kode."])
    card(s, 8.88, 2.2, 3.75, 2.2, "Deploy harus sederhana", ["- Database diminta memakai SQLite.", "- Admin butuh upload gambar lokal, bukan hanya URL."])
    s.rect(emu(0.72), emu(5.1), emu(11.9), emu(0.95), COLORS["navy3"], border="26324A")
    s.text(emu(0.98), emu(5.32), emu(11.1), emu(0.38), ["Solusi: satu sistem CMS + landing page yang terhubung langsung ke backend dan SQLite."], size=20, color=COLORS["white"], bold=True)
    s.footer(2)
    slides.append(s)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["02 | Tujuan Projek"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(7.8), emu(0.85), ["Membangun CMS siap pakai untuk F&B"], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    card(s, 0.72, 2.05, 3.65, 3.0, "Mudah dikelola", ["- Admin bisa mengatur menu, galeri, banner, testimoni, stok, transaksi, dan akun.", "- Form dibuat konsisten dan mendukung dark mode."])
    card(s, 4.85, 2.05, 3.65, 3.0, "Sinkron real-time", ["- Landing page membaca data dari database.", "- Perubahan CMS langsung memengaruhi konten publik."])
    card(s, 8.98, 2.05, 3.65, 3.0, "Siap deploy", ["- SQLite untuk database sederhana.", "- Upload lokal tersimpan di public/uploads.", "- ZIP deploy dan panduan langkah jalan disiapkan."])
    s.text(emu(0.78), emu(5.65), emu(11.7), emu(0.55), ["Output akhir: aplikasi Next.js full-stack dengan frontend modern, API route, Prisma ORM, dan database SQLite."], size=18, color=COLORS["muted"])
    s.footer(3)
    slides.append(s)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["03 | Ringkasan Solusi"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(6.3), emu(0.82), ["Dua sisi aplikasi dalam satu sistem"], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    card(s, 0.75, 2.08, 5.55, 3.35, "Landing Page Publik", ["- Beranda, Tentang Kami, Menu, Galeri, Testimoni, Lokasi, Hubungi Kami.", "- Responsive, dark mode, slider konten, form kontak, form testimoni.", "- Data menu, galeri, testimoni, dan banner berasal dari DB."])
    card(s, 7.02, 2.08, 5.55, 3.35, "CMS / Backend", ["- Dashboard statistik bisnis.", "- CRUD menu, stok, transaksi, laporan, banner, galeri, akun, pesan, dan testimoni.", "- Upload gambar lokal atau input URL manual."])
    s.rect(emu(0.75), emu(5.78), emu(11.82), emu(0.42), COLORS["orange"])
    s.text(emu(0.98), emu(5.89), emu(11.3), emu(0.22), ["Frontend dan backend memakai satu sumber data: SQLite melalui Prisma."], size=13, color=COLORS["white"], bold=True, align="c")
    s.footer(4)
    slides.append(s)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["04 | Role Pengguna"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(5.8), emu(0.75), ["Hak akses dibuat bertingkat"], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    card(s, 0.78, 2.02, 3.55, 2.85, "Admin", ["- Mengelola akun pengguna.", "- Mengelola seluruh data CMS.", "- Akses penuh ke pengaturan sistem."])
    card(s, 4.88, 2.02, 3.55, 2.85, "Owner", ["- Melihat dashboard dan laporan.", "- Memantau transaksi, stok, dan performa.", "- Mengelola konten bisnis."])
    card(s, 8.98, 2.02, 3.55, 2.85, "Kasir", ["- Menginput transaksi.", "- Melihat data operasional yang relevan.", "- Mendukung aktivitas harian outlet."])
    s.text(emu(0.84), emu(5.55), emu(11.6), emu(0.52), ["Autentikasi menggunakan NextAuth Credentials dengan password yang di-hash memakai bcrypt."], size=18, color=COLORS["muted"], align="c")
    s.footer(5)
    slides.append(s)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["05 | Fitur Utama CMS"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(7.5), emu(0.75), ["Modul yang sudah tersinkron"], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    feature_cards = [
        ("Dashboard", "Statistik pemasukan, pengeluaran, transaksi, dan stok rendah."),
        ("Menu", "CRUD menu, harga, deskripsi, status aktif, dan gambar."),
        ("Galeri", "Kelola foto/video untuk landing page."),
        ("Testimoni", "Moderasi review pelanggan dan rating."),
        ("Banner Promo", "Kelola promo aktif untuk hero landing page."),
        ("Transaksi & Laporan", "Data pemasukan/pengeluaran dan rekap bisnis."),
        ("Stok", "Monitoring stok dan batas minimal."),
        ("Akun & Profil", "Role pengguna, password, dan preferensi notifikasi."),
    ]
    for idx, (title, desc) in enumerate(feature_cards):
        col = idx % 4
        row = idx // 4
        x = 0.72 + col * 3.08
        y = 2.0 + row * 1.75
        card(s, x, y, 2.78, 1.38, title, [desc])
    s.footer(6)
    slides.append(s)

    s = Slide(COLORS["light"])
    s.rect(emu(0), emu(0), SLIDE_W, emu(1.0), COLORS["navy"], radius=False)
    s.text(emu(0.65), emu(0.32), emu(5.4), emu(0.32), ["06 | Landing Page"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.28), emu(5.2), emu(0.75), ["Desain publik modern dan responsif"], size=30, color=COLORS["navy"], bold=True, font="Aptos Display")
    s.text(emu(0.72), emu(2.15), emu(4.5), emu(2.2), ["- Header sticky dan aktif per section", "- Dark mode", "- Slider menu, galeri, testimoni", "- Form Hubungi Kami dan testimoni", "- Konten diambil dari database"], size=17, color=COLORS["slate"], spacing=70)
    s.rect(emu(5.15), emu(1.25), emu(7.35), emu(5.2), COLORS["white"], border="CBD5E1")
    add_picture(s, "landing", 5.3, 1.42, 7.05, 4.85)
    s.text(emu(0.72), emu(6.74), emu(5.0), emu(0.25), ["VibeCMS F&B Edition | 2026"], size=8, color=COLORS["slate"])
    s.text(emu(12.0), emu(6.74), emu(0.75), emu(0.25), ["07"], size=8, color=COLORS["slate"], align="r")
    slides.append(s)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["07 | Upload Gambar"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(7.8), emu(0.75), ["Tidak hanya URL, bisa upload lokal"], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    card(s, 0.78, 2.05, 3.8, 2.9, "Field gambar di CMS", ["- Menu: gambar utama.", "- Galeri: media foto/video.", "- Banner: gambar promo.", "- Testimoni: foto pelanggan."])
    card(s, 4.85, 2.05, 3.8, 2.9, "API Upload", ["- Route: /api/uploads.", "- Format: JPG, PNG, WEBP, GIF.", "- Maksimal 5 MB.", "- Wajib login."])
    card(s, 8.92, 2.05, 3.8, 2.9, "Penyimpanan", ["- File masuk public/uploads.", "- Database menyimpan path /uploads/...", "- URL eksternal tetap bisa dipakai."])
    s.rect(emu(1.0), emu(5.55), emu(11.3), emu(0.55), COLORS["orange"])
    s.text(emu(1.15), emu(5.72), emu(11.0), emu(0.22), ["Upload lokal cocok untuk deployment VPS/server Node dengan filesystem permanen."], size=13, color=COLORS["white"], bold=True, align="c")
    s.footer(8)
    slides.append(s)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["08 | Arsitektur Sistem"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(6.8), emu(0.75), ["Alur FE, BE, dan DB"], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    stages = [
        ("Landing Page", "Next.js App Router\nServer components"),
        ("CMS Dashboard", "Client forms\nDark mode UI"),
        ("API Routes", "CRUD + auth\nUpload multipart"),
        ("Prisma ORM", "Schema + migrations\nValidation layer"),
        ("SQLite", "Data bisnis\nSimple deployment"),
    ]
    for idx, (title, desc) in enumerate(stages):
        x = 0.65 + idx * 2.48
        s.rect(emu(x), emu(2.35), emu(2.0), emu(1.35), COLORS["navy2"], border="334155")
        s.text(emu(x + 0.12), emu(2.58), emu(1.76), emu(0.26), [title], size=13, color=COLORS["white"], bold=True, align="c")
        s.text(emu(x + 0.12), emu(2.98), emu(1.76), emu(0.55), desc.split("\n"), size=9, color=COLORS["muted"], align="c")
        if idx < len(stages) - 1:
            s.rect(emu(x + 2.06), emu(2.93), emu(0.32), emu(0.08), COLORS["orange"], radius=False)
    s.rect(emu(1.2), emu(4.72), emu(4.0), emu(1.0), COLORS["navy3"], border="26324A")
    s.text(emu(1.42), emu(4.95), emu(3.55), emu(0.44), ["public/uploads"], size=20, color=COLORS["white"], bold=True, align="c")
    s.text(emu(1.42), emu(5.38), emu(3.55), emu(0.22), ["storage gambar lokal"], size=10, color=COLORS["muted"], align="c")
    s.rect(emu(7.75), emu(4.72), emu(4.0), emu(1.0), COLORS["navy3"], border="26324A")
    s.text(emu(7.96), emu(4.95), emu(3.55), emu(0.44), ["NextAuth"], size=20, color=COLORS["white"], bold=True, align="c")
    s.text(emu(7.96), emu(5.38), emu(3.55), emu(0.22), ["auth + role session"], size=10, color=COLORS["muted"], align="c")
    s.footer(9)
    slides.append(s)

    s = Slide(COLORS["light"])
    s.rect(emu(0), emu(0), SLIDE_W, emu(1.0), COLORS["navy"], radius=False)
    s.text(emu(0.65), emu(0.32), emu(5.5), emu(0.38), ["09 | Sinkronisasi Data"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.24), emu(6.6), emu(0.7), ["Mapping CMS ke Landing Page"], size=30, color=COLORS["navy"], bold=True, font="Aptos Display")
    rows = [
        ("Menu CMS", "/api/menu", "Section Menu + hero fallback"),
        ("Galeri CMS", "/api/galeri", "Slider Galeri"),
        ("Testimoni CMS", "/api/testimoni", "Slider Review"),
        ("Banner Promo", "/api/banner", "Hero promo aktif"),
        ("Pengaturan Landing", "/api/site-settings", "Brand, kontak, lokasi, sosial media"),
        ("Form Publik", "/api/public/contact & /api/public/testimoni", "Pesan masuk dan review tamu"),
    ]
    headers = ["Modul CMS", "Backend API", "Tampil di FE"]
    widths = [3.35, 3.35, 5.0]
    x0, y0 = 0.72, 2.08
    x = x0
    for header, width in zip(headers, widths):
        s.rect(emu(x), emu(y0), emu(width), emu(0.48), COLORS["orange"], radius=False)
        s.text(emu(x + 0.12), emu(y0 + 0.13), emu(width - 0.24), emu(0.18), [header], size=10, color=COLORS["white"], bold=True)
        x += width
    for i, row in enumerate(rows):
        y = y0 + 0.48 + i * 0.58
        x = x0
        for value, width in zip(row, widths):
            s.rect(emu(x), emu(y), emu(width), emu(0.58), COLORS["white"], radius=False, border="E2E8F0")
            s.text(emu(x + 0.12), emu(y + 0.18), emu(width - 0.24), emu(0.2), [value], size=9, color=COLORS["slate"])
            x += width
    s.text(emu(0.72), emu(6.54), emu(5.0), emu(0.25), ["VibeCMS F&B Edition | 2026"], size=8, color=COLORS["slate"])
    s.text(emu(12.0), emu(6.54), emu(0.75), emu(0.25), ["10"], size=8, color=COLORS["slate"], align="r")
    slides.append(s)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["10 | Database"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(6.3), emu(0.75), ["SQLite dengan Prisma migrations"], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    card(s, 0.76, 2.0, 3.8, 3.3, "Model utama", ["User", "Menu", "Galeri", "Testimoni", "BannerPromo", "Transaksi", "Stok", "ContactMessage", "SiteSetting", "UserSetting"])
    card(s, 4.86, 2.0, 3.8, 3.3, "Kelebihan SQLite", ["- Setup sederhana.", "- Cocok untuk demo dan deployment kecil.", "- Backup cukup file database.", "- Tidak perlu server DB terpisah."])
    card(s, 8.96, 2.0, 3.8, 3.3, "Perhatian deploy", ["- Gunakan VPS/server Node.", "- Backup production.db.", "- Backup public/uploads.", "- Serverless tidak ideal untuk file permanen."])
    s.footer(11)
    slides.append(s)

    s = Slide()
    s.text(emu(0.65), emu(0.55), emu(5.5), emu(0.38), ["11 | Deployment"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.05), emu(7.2), emu(0.75), ["Sudah disiapkan sebagai ZIP deploy"], size=34, color=COLORS["white"], bold=True, font="Aptos Display")
    card(s, 0.78, 2.02, 3.75, 2.95, "Isi ZIP", ["- Source code.", "- package-lock.json.", "- Prisma schema + migrations.", "- .env.example.", "- DEPLOYMENT.md.", "- public/uploads."])
    card(s, 4.84, 2.02, 3.75, 2.95, "Tidak ikut ZIP", ["- node_modules.", "- .next.", "- .env.", "- dev.db.", "- file log/cache.", "- data development lokal."])
    card(s, 8.9, 2.02, 3.75, 2.95, "Command deploy", ["npm install", "npm run deploy:prepare", "npm run start", "", "Login awal:", "admin / password123"])
    s.rect(emu(0.78), emu(5.58), emu(11.86), emu(0.52), COLORS["orange"])
    s.text(emu(0.95), emu(5.74), emu(11.5), emu(0.22), ["deploy:prepare = generate Prisma + migrate SQLite + seed + build production"], size=12, color=COLORS["white"], bold=True, align="c")
    s.footer(12)
    slides.append(s)

    s = Slide(COLORS["light"])
    s.rect(emu(0), emu(0), SLIDE_W, emu(1.0), COLORS["navy"], radius=False)
    s.text(emu(0.65), emu(0.32), emu(5.5), emu(0.38), ["12 | Demo Flow"], size=12, color=COLORS["orange"], bold=True)
    s.text(emu(0.65), emu(1.25), emu(7.0), emu(0.78), ["Alur yang bisa ditunjukkan saat presentasi"], size=30, color=COLORS["navy"], bold=True, font="Aptos Display")
    flow = [
        ("1", "Buka landing page", "Tunjukkan hero, slider menu, galeri, testimoni, lokasi, dan form."),
        ("2", "Login CMS", "Masuk sebagai Admin, Owner, atau Kasir."),
        ("3", "Update data", "Tambah menu/banner/galeri/testimoni dan upload gambar lokal."),
        ("4", "Cek sinkron", "Refresh landing page, data baru langsung tampil."),
        ("5", "Laporan & stok", "Tunjukkan dashboard, transaksi, laporan, dan stok rendah."),
    ]
    for i, (num, title, desc) in enumerate(flow):
        y = 2.2 + i * 0.78
        s.rect(emu(0.78), emu(y), emu(0.42), emu(0.42), COLORS["orange"])
        s.text(emu(0.91), emu(y + 0.1), emu(0.18), emu(0.18), [num], size=9, color=COLORS["white"], bold=True, align="c")
        s.text(emu(1.42), emu(y - 0.02), emu(3.2), emu(0.25), [title], size=16, color=COLORS["navy"], bold=True)
        s.text(emu(4.55), emu(y), emu(7.4), emu(0.25), [desc], size=13, color=COLORS["slate"])
    s.rect(emu(0.78), emu(6.08), emu(11.5), emu(0.48), COLORS["navy"])
    s.text(emu(0.98), emu(6.23), emu(11.1), emu(0.18), ["Kesimpulan: VibeCMS siap digunakan sebagai CMS F&B dengan FE, BE, dan DB yang sudah sinkron."], size=11, color=COLORS["white"], bold=True, align="c")
    s.text(emu(0.72), emu(6.84), emu(5.0), emu(0.25), ["VibeCMS F&B Edition | 2026"], size=8, color=COLORS["slate"])
    s.text(emu(12.0), emu(6.84), emu(0.75), emu(0.25), ["13"], size=8, color=COLORS["slate"], align="r")
    slides.append(s)

    s = Slide()
    s.rect(emu(-0.2), emu(-0.2), emu(4.2), emu(2.3), COLORS["orange"], opacity=15000)
    s.rect(emu(9.4), emu(4.9), emu(4.5), emu(2.4), COLORS["orange"], opacity=16000)
    s.text(emu(0.8), emu(1.35), emu(11.4), emu(0.5), ["Terima Kasih"], size=42, color=COLORS["white"], bold=True, align="c", font="Aptos Display")
    s.text(emu(1.95), emu(2.18), emu(9.4), emu(0.66), ["VibeCMS F&B Edition membuktikan bahwa CMS bisnis kecil bisa dibuat modern, sinkron, dan tetap mudah dideploy."], size=20, color=COLORS["muted"], align="c")
    s.rect(emu(4.85), emu(3.72), emu(3.65), emu(0.62), COLORS["orange"])
    s.text(emu(5.1), emu(3.91), emu(3.15), emu(0.24), ["Q&A / Demo"], size=16, color=COLORS["white"], bold=True, align="c")
    slides.append(s)

    return slides, media


def rels_xml(rels: list[tuple[str, str, str]]) -> str:
    type_map = {
        "slide": "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide",
        "slideMaster": "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster",
        "slideLayout": "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout",
        "theme": "http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme",
        "image": "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image",
        "officeDocument": "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument",
        "core": "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties",
        "app": "http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties",
    }
    body = "".join(
        f'<Relationship Id="{rid}" Type="{type_map[kind]}" Target="{target}"/>'
        for rid, kind, target in rels
    )
    return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="{NS_REL}">{body}</Relationships>'


def presentation_xml(count: int) -> str:
    slide_ids = "".join(
        f'<p:sldId id="{255 + idx}" r:id="rId{idx + 1}"/>'
        for idx in range(1, count + 1)
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<p:presentation xmlns:a="{NS_A}" xmlns:r="{NS_R}" xmlns:p="{NS_P}" saveSubsetFonts="1">'
        '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>'
        f"<p:sldIdLst>{slide_ids}</p:sldIdLst>"
        f'<p:sldSz cx="{SLIDE_W}" cy="{SLIDE_H}" type="wide"/>'
        '<p:notesSz cx="6858000" cy="9144000"/>'
        "<p:defaultTextStyle>"
        '<a:defPPr><a:defRPr lang="id-ID"/></a:defPPr>'
        "</p:defaultTextStyle>"
        "</p:presentation>"
    )


def master_xml() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<p:sldMaster xmlns:a="{NS_A}" xmlns:r="{NS_R}" xmlns:p="{NS_P}">'
        "<p:cSld><p:spTree>"
        "<p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>"
        "<p:grpSpPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"0\" cy=\"0\"/><a:chOff x=\"0\" y=\"0\"/><a:chExt cx=\"0\" cy=\"0\"/></a:xfrm></p:grpSpPr>"
        "</p:spTree></p:cSld>"
        '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>'
        '<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>'
        "<p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles>"
        "</p:sldMaster>"
    )


def layout_xml() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<p:sldLayout xmlns:a="{NS_A}" xmlns:r="{NS_R}" xmlns:p="{NS_P}" type="blank" preserve="1">'
        '<p:cSld name="Blank"><p:spTree>'
        '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
        '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
        "</p:spTree></p:cSld>"
        "<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>"
        "</p:sldLayout>"
    )


def theme_xml() -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<a:theme xmlns:a="{NS_A}" name="VibeCMS Theme">'
        "<a:themeElements>"
        "<a:clrScheme name=\"VibeCMS\">"
        "<a:dk1><a:srgbClr val=\"080D1F\"/></a:dk1>"
        "<a:lt1><a:srgbClr val=\"FFFFFF\"/></a:lt1>"
        "<a:dk2><a:srgbClr val=\"10182D\"/></a:dk2>"
        "<a:lt2><a:srgbClr val=\"F8FAFC\"/></a:lt2>"
        "<a:accent1><a:srgbClr val=\"FF6A00\"/></a:accent1>"
        "<a:accent2><a:srgbClr val=\"2563EB\"/></a:accent2>"
        "<a:accent3><a:srgbClr val=\"22C55E\"/></a:accent3>"
        "<a:accent4><a:srgbClr val=\"F59E0B\"/></a:accent4>"
        "<a:accent5><a:srgbClr val=\"A855F7\"/></a:accent5>"
        "<a:accent6><a:srgbClr val=\"64748B\"/></a:accent6>"
        "<a:hlink><a:srgbClr val=\"2563EB\"/></a:hlink>"
        "<a:folHlink><a:srgbClr val=\"7C3AED\"/></a:folHlink>"
        "</a:clrScheme>"
        "<a:fontScheme name=\"Aptos\"><a:majorFont><a:latin typeface=\"Aptos Display\"/></a:majorFont><a:minorFont><a:latin typeface=\"Aptos\"/></a:minorFont></a:fontScheme>"
        "<a:fmtScheme name=\"VibeCMS\"><a:fillStyleLst><a:solidFill><a:schemeClr val=\"phClr\"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w=\"12700\"><a:solidFill><a:schemeClr val=\"phClr\"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val=\"phClr\"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme>"
        "</a:themeElements>"
        "</a:theme>"
    )


def content_types(count: int, media: dict[int, Path]) -> str:
    defaults = [
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
        '<Default Extension="xml" ContentType="application/xml"/>',
    ]
    extensions = {path.suffix.lower().lstrip(".") for path in media.values()}
    if "jpg" in extensions or "jpeg" in extensions:
        defaults.append('<Default Extension="jpg" ContentType="image/jpeg"/>')
        defaults.append('<Default Extension="jpeg" ContentType="image/jpeg"/>')
    if "png" in extensions:
        defaults.append('<Default Extension="png" ContentType="image/png"/>')
    overrides = [
        '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>',
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>',
        '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>',
        '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>',
        '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>',
        '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>',
    ]
    for i in range(1, count + 1):
        overrides.append(
            f'<Override PartName="/ppt/slides/slide{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
        )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        f"{''.join(defaults)}{''.join(overrides)}"
        "</Types>"
    )


def app_props(count: int) -> str:
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
        "<Application>Codex</Application>"
        f"<Slides>{count}</Slides>"
        "<PresentationFormat>Widescreen</PresentationFormat>"
        "</Properties>"
    )


def core_props() -> str:
    now = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
        "<dc:title>VibeCMS F&amp;B Edition Project Presentation</dc:title>"
        "<dc:creator>Codex</dc:creator>"
        "<cp:lastModifiedBy>Codex</cp:lastModifiedBy>"
        f'<dcterms:created xsi:type="dcterms:W3CDTF">{now}</dcterms:created>'
        f'<dcterms:modified xsi:type="dcterms:W3CDTF">{now}</dcterms:modified>'
        "</cp:coreProperties>"
    )


def main() -> None:
    images = {
        "landing": WORKSPACE_DIR / "File" / "UI_Landing_Page_pages-to-jpg-0001.jpg",
        "class": WORKSPACE_DIR / "File" / "Implementasi Proyek TI-Class Diagram.png",
        "waterfall": WORKSPACE_DIR / "File" / "waterfall_diagram.png",
    }
    slides, media = build_slides(images)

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

    print(OUTPUT)


if __name__ == "__main__":
    main()
