import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hasOwn,
  nullableString,
  parseInteger,
  requiredString,
} from "@/lib/api-helpers";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.testimoni.findUnique({ where: { id } });
    if (!existing) {
      return Response.json(
        { error: "Testimoni tidak ditemukan" },
        { status: 404 }
      );
    }

    const nextNamaPelanggan = hasOwn(body, "namaPelanggan")
      ? requiredString(body.namaPelanggan)
      : existing.namaPelanggan;
    const nextIsi = hasOwn(body, "isi") ? requiredString(body.isi) : existing.isi;
    const nextRating = hasOwn(body, "rating")
      ? parseInteger(body.rating)
      : existing.rating;

    if (!nextNamaPelanggan || !nextIsi) {
      return Response.json(
        { error: "namaPelanggan dan isi wajib diisi" },
        { status: 400 }
      );
    }

    if (nextRating === null || nextRating < 1 || nextRating > 5) {
      return Response.json({ error: "Rating tidak valid" }, { status: 400 });
    }

    const testimoni = await prisma.testimoni.update({
      where: { id },
      data: {
        namaPelanggan: nextNamaPelanggan,
        isi: nextIsi,
        foto: hasOwn(body, "foto") ? nullableString(body.foto) : existing.foto,
        rating: nextRating,
        statusTampil:
          typeof body.statusTampil === "boolean"
            ? body.statusTampil
            : existing.statusTampil,
      },
    });

    return Response.json(testimoni);
  } catch (error) {
    return Response.json(
      { error: "Gagal memperbarui testimoni" },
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

    const existing = await prisma.testimoni.findUnique({ where: { id } });
    if (!existing) {
      return Response.json(
        { error: "Testimoni tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.testimoni.delete({ where: { id } });
    return Response.json({ message: "Testimoni berhasil dihapus" });
  } catch (error) {
    return Response.json(
      { error: "Gagal menghapus testimoni" },
      { status: 500 }
    );
  }
}
