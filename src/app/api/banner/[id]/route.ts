import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hasOwn,
  nullableDate,
  nullableString,
  requiredString,
} from "@/lib/api-helpers";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.bannerPromo.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Banner tidak ditemukan" }, { status: 404 });
    }

    const nextJudul = hasOwn(body, "judul")
      ? requiredString(body.judul)
      : existing.judul;
    if (!nextJudul) {
      return Response.json({ error: "judul wajib diisi" }, { status: 400 });
    }

    const tanggalMulai = hasOwn(body, "tanggalMulai")
      ? nullableDate(body.tanggalMulai)
      : existing.tanggalMulai;
    const tanggalBerakhir = hasOwn(body, "tanggalBerakhir")
      ? nullableDate(body.tanggalBerakhir)
      : existing.tanggalBerakhir;

    if (
      (body.tanggalMulai && !tanggalMulai) ||
      (body.tanggalBerakhir && !tanggalBerakhir)
    ) {
      return Response.json({ error: "Tanggal tidak valid" }, { status: 400 });
    }

    const banner = await prisma.bannerPromo.update({
      where: { id },
      data: {
        judul: nextJudul,
        gambar: hasOwn(body, "gambar")
          ? nullableString(body.gambar)
          : existing.gambar,
        deskripsi: hasOwn(body, "deskripsi")
          ? nullableString(body.deskripsi)
          : existing.deskripsi,
        tanggalMulai,
        tanggalBerakhir,
        aktif: typeof body.aktif === "boolean" ? body.aktif : existing.aktif,
      },
    });

    return Response.json(banner);
  } catch (error) {
    return Response.json(
      { error: "Gagal memperbarui banner" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.bannerPromo.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Banner tidak ditemukan" }, { status: 404 });
    }

    await prisma.bannerPromo.delete({ where: { id } });
    return Response.json({ message: "Banner berhasil dihapus" });
  } catch (error) {
    return Response.json(
      { error: "Gagal menghapus banner" },
      { status: 500 }
    );
  }
}
