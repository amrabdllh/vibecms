import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  hasOwn,
  nullableString,
  parseFiniteNumber,
  parseInteger,
  requiredString,
} from "@/lib/api-helpers";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.stok.findUnique({ where: { id } });
    if (!existing) {
      return Response.json(
        { error: "Item stok tidak ditemukan" },
        { status: 404 }
      );
    }

    const nextNamaBarang = hasOwn(body, "namaBarang")
      ? requiredString(body.namaBarang)
      : existing.namaBarang;
    const nextJumlahStok = hasOwn(body, "jumlahStok")
      ? parseInteger(body.jumlahStok)
      : existing.jumlahStok;
    const nextStokMinimal = hasOwn(body, "stokMinimal")
      ? parseInteger(body.stokMinimal)
      : existing.stokMinimal;
    const nextHargaBeli = hasOwn(body, "hargaBeli")
      ? body.hargaBeli === null || body.hargaBeli === ""
        ? null
        : parseFiniteNumber(body.hargaBeli)
      : existing.hargaBeli;

    if (!nextNamaBarang) {
      return Response.json({ error: "namaBarang wajib diisi" }, { status: 400 });
    }

    if (nextJumlahStok === null || nextJumlahStok < 0) {
      return Response.json(
        { error: "jumlahStok harus angka valid" },
        { status: 400 }
      );
    }

    if (nextStokMinimal === null || nextStokMinimal < 0) {
      return Response.json(
        { error: "stokMinimal harus angka valid" },
        { status: 400 }
      );
    }

    if (nextHargaBeli !== null && nextHargaBeli < 0) {
      return Response.json(
        { error: "hargaBeli harus angka valid" },
        { status: 400 }
      );
    }

    const stok = await prisma.$transaction(async (tx) => {
      const updated = await tx.stok.update({
        where: { id },
        data: {
          namaBarang: nextNamaBarang,
          jumlahStok: nextJumlahStok,
          satuan: hasOwn(body, "satuan")
            ? nullableString(body.satuan) ?? "kg"
            : existing.satuan,
          hargaBeli: nextHargaBeli,
          stokMinimal: nextStokMinimal,
        },
      });

      if (nextJumlahStok !== existing.jumlahStok) {
        const selisih = Math.abs(nextJumlahStok - existing.jumlahStok);
        const aksi = nextJumlahStok > existing.jumlahStok ? "tambah" : "kurangi";
        await tx.stokHistory.create({
          data: {
            stokId: existing.id,
            namaBarang: updated.namaBarang,
            aksi,
            jumlah: selisih,
            stokSebelum: existing.jumlahStok,
            stokSesudah: nextJumlahStok,
            keterangan: aksi === "tambah" ? "Stok ditambah" : "Stok dikurangi",
            userId: session.user.id,
          },
        });
      } else if (
        nextNamaBarang !== existing.namaBarang ||
        nextStokMinimal !== existing.stokMinimal ||
        nextHargaBeli !== existing.hargaBeli ||
        (hasOwn(body, "satuan") && (nullableString(body.satuan) ?? "kg") !== existing.satuan)
      ) {
        await tx.stokHistory.create({
          data: {
            stokId: existing.id,
            namaBarang: updated.namaBarang,
            aksi: "ubah",
            jumlah: 0,
            stokSebelum: existing.jumlahStok,
            stokSesudah: updated.jumlahStok,
            keterangan: "Detail stok diubah",
            userId: session.user.id,
          },
        });
      }

      return updated;
    });

    return Response.json(stok);
  } catch (error) {
    return Response.json(
      { error: "Gagal memperbarui item stok" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.stok.findUnique({ where: { id } });
    if (!existing) {
      return Response.json(
        { error: "Item stok tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.stokHistory.create({
        data: {
          stokId: existing.id,
          namaBarang: existing.namaBarang,
          aksi: "hapus",
          jumlah: existing.jumlahStok,
          stokSebelum: existing.jumlahStok,
          stokSesudah: 0,
          keterangan: "Barang stok dihapus",
          userId: session.user.id,
        },
      });

      await tx.stok.delete({ where: { id } });
    });
    return Response.json({ message: "Item stok berhasil dihapus" });
  } catch (error) {
    return Response.json(
      { error: "Gagal menghapus item stok" },
      { status: 500 }
    );
  }
}
