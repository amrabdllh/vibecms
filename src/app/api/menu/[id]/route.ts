import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hasOwn,
  nullableString,
  parseFiniteNumber,
  requiredString,
} from "@/lib/api-helpers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const menu = await prisma.menu.findUnique({
      where: { id },
      include: { menuImages: true },
    });

    if (!menu) {
      return Response.json({ error: "Menu tidak ditemukan" }, { status: 404 });
    }

    return Response.json(menu);
  } catch (error) {
    return Response.json({ error: "Gagal mengambil data menu" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.menu.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Menu tidak ditemukan" }, { status: 404 });
    }

    const nextHarga = hasOwn(body, "harga")
      ? parseFiniteNumber(body.harga)
      : existing.harga;
    if (nextHarga === null) {
      return Response.json({ error: "Harga tidak valid" }, { status: 400 });
    }

    const nextNamaMenu = hasOwn(body, "namaMenu")
      ? requiredString(body.namaMenu)
      : existing.namaMenu;
    if (!nextNamaMenu) {
      return Response.json({ error: "namaMenu wajib diisi" }, { status: 400 });
    }

    const menu = await prisma.menu.update({
      where: { id },
      data: {
        namaMenu: nextNamaMenu,
        harga: nextHarga,
        deskripsi: hasOwn(body, "deskripsi")
          ? nullableString(body.deskripsi)
          : existing.deskripsi,
        gambarUtama: hasOwn(body, "gambarUtama")
          ? nullableString(body.gambarUtama)
          : existing.gambarUtama,
        statusAktif:
          typeof body.statusAktif === "boolean"
            ? body.statusAktif
            : existing.statusAktif,
      },
    });

    return Response.json(menu);
  } catch (error) {
    return Response.json({ error: "Gagal memperbarui menu" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.menu.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Menu tidak ditemukan" }, { status: 404 });
    }

    await prisma.menu.delete({ where: { id } });
    return Response.json({ message: "Menu berhasil dihapus" });
  } catch (error) {
    return Response.json({ error: "Gagal menghapus menu" }, { status: 500 });
  }
}
