import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const transaksi = await prisma.transaksi.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, namaLengkap: true, username: true, role: true } },
        menu: { select: { id: true, namaMenu: true, harga: true } },
        stok: { select: { id: true, namaBarang: true, satuan: true } },
      },
    });

    if (!transaksi) {
      return Response.json(
        { error: "Transaksi tidak ditemukan" },
        { status: 404 }
      );
    }

    if (session.user.role === "Kasir" && transaksi.userId !== session.user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    return Response.json(transaksi);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data transaksi" },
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

    const existing = await prisma.transaksi.findUnique({
      where: { id },
      include: {
        menu: { select: { namaMenu: true } },
      },
    });
    if (!existing) {
      return Response.json(
        { error: "Transaksi tidak ditemukan" },
        { status: 404 }
      );
    }

    if (session.user.role === "Kasir" && existing.userId !== session.user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      if (
        existing.tipe === "pemasukan" &&
        existing.stokId &&
        existing.jumlahStokKeluar &&
        existing.jumlahStokKeluar > 0
      ) {
        const stok = await tx.stok.findUnique({ where: { id: existing.stokId } });
        if (stok) {
          const stokSesudah = stok.jumlahStok + existing.jumlahStokKeluar;
          await tx.stok.update({
            where: { id: stok.id },
            data: { jumlahStok: stokSesudah },
          });
          await tx.stokHistory.create({
            data: {
              stokId: stok.id,
              namaBarang: stok.namaBarang,
              aksi: "tambah",
              jumlah: existing.jumlahStokKeluar,
              stokSebelum: stok.jumlahStok,
              stokSesudah,
              keterangan: existing.menu
                ? `Rollback stok dari penghapusan transaksi ${existing.menu.namaMenu}`
                : "Rollback stok dari penghapusan transaksi",
              userId: session.user.id,
            },
          });
        }
      }

      await tx.transaksi.delete({ where: { id } });
    });
    return Response.json({ message: "Transaksi berhasil dihapus" });
  } catch (error) {
    return Response.json(
      { error: "Gagal menghapus transaksi" },
      { status: 500 }
    );
  }
}
