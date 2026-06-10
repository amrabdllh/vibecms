import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hasOwn, nullableString, requiredString } from "@/lib/api-helpers";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.galeri.findUnique({ where: { id } });
    if (!existing) {
      return Response.json(
        { error: "Item galeri tidak ditemukan" },
        { status: 404 }
      );
    }

    const galeri = await prisma.galeri.update({
      where: { id },
      data: {
        urlGambar: hasOwn(body, "urlGambar")
          ? requiredString(body.urlGambar) || existing.urlGambar
          : existing.urlGambar,
        keterangan: hasOwn(body, "keterangan")
          ? nullableString(body.keterangan)
          : existing.keterangan,
        tipe: hasOwn(body, "tipe")
          ? requiredString(body.tipe) || existing.tipe
          : existing.tipe,
      },
    });

    return Response.json(galeri);
  } catch (error) {
    return Response.json(
      { error: "Gagal memperbarui item galeri" },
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

    const existing = await prisma.galeri.findUnique({ where: { id } });
    if (!existing) {
      return Response.json(
        { error: "Item galeri tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.galeri.delete({ where: { id } });
    return Response.json({ message: "Item galeri berhasil dihapus" });
  } catch (error) {
    return Response.json(
      { error: "Gagal menghapus item galeri" },
      { status: 500 }
    );
  }
}
