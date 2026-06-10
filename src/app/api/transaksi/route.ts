import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  nullableDate,
  nullableString,
  parseFiniteNumber,
  parseInteger,
  requiredString,
} from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const tipe = searchParams.get("tipe") || "";
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";

    const where: Record<string, unknown> =
      session.user.role === "Kasir" ? { userId: session.user.id } : {};

    if (tipe) {
      where.tipe = tipe;
    }

    if (startDate || endDate) {
      where.tanggal = {};
      if (startDate) {
        (where.tanggal as Record<string, Date>).gte = new Date(startDate);
      }
      if (endDate) {
        const endOfDay = new Date(endDate);
        endOfDay.setHours(23, 59, 59, 999);
        (where.tanggal as Record<string, Date>).lte = endOfDay;
      }
    }

    const transaksi = await prisma.transaksi.findMany({
      where,
      orderBy: { tanggal: "desc" },
      include: {
        user: { select: { id: true, namaLengkap: true, username: true } },
        menu: { select: { id: true, namaMenu: true, harga: true } },
        stok: { select: { id: true, namaBarang: true, satuan: true } },
      },
    });

    return Response.json(transaksi);
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data transaksi" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const tipe = requiredString(body.tipe);
    let jumlah = parseFiniteNumber(body.jumlah);
    const tanggal = nullableDate(body.tanggal);
    const menuId = nullableString(body.menuId);
    const jumlahItem = parseInteger(body.jumlahItem);
    const stokId = nullableString(body.stokId);
    const jumlahStokKeluar = parseInteger(body.jumlahStokKeluar);

    if (!tipe) {
      return Response.json(
        { error: "tipe wajib diisi" },
        { status: 400 }
      );
    }

    if (!["pemasukan", "pengeluaran"].includes(tipe)) {
      return Response.json(
        { error: "tipe harus berupa 'pemasukan' atau 'pengeluaran'" },
        { status: 400 }
      );
    }

    if (body.tanggal && !tanggal) {
      return Response.json({ error: "Tanggal tidak valid" }, { status: 400 });
    }

    const userId = session.user.id;
    const userExists = await prisma.user.findUnique({ where: { id: userId } });
    if (!userExists) {
      return Response.json({ error: "User tidak ditemukan" }, { status: 404 });
    }

    let menu: { id: string; namaMenu: string; harga: number } | null = null;
    if (tipe === "pemasukan" && menuId) {
      if (jumlahItem === null || jumlahItem <= 0) {
        return Response.json(
          { error: "Jumlah item menu harus lebih dari 0" },
          { status: 400 }
        );
      }

      menu = await prisma.menu.findUnique({
        where: { id: menuId },
        select: { id: true, namaMenu: true, harga: true },
      });
      if (!menu) {
        return Response.json({ error: "Menu tidak ditemukan" }, { status: 404 });
      }

      jumlah = menu.harga * jumlahItem;
    }

    if (jumlah === null || jumlah < 0) {
      return Response.json(
        { error: "jumlah harus angka valid" },
        { status: 400 }
      );
    }

    if (stokId && (jumlahStokKeluar === null || jumlahStokKeluar <= 0)) {
      return Response.json(
        { error: "Jumlah stok keluar harus lebih dari 0" },
        { status: 400 }
      );
    }

    const finalJumlah = jumlah;

    const transaksi = await prisma.$transaction(async (tx) => {
      if (stokId && jumlahStokKeluar) {
        const stok = await tx.stok.findUnique({ where: { id: stokId } });
        if (!stok) {
          throw new Error("STOK_NOT_FOUND");
        }
        if (stok.jumlahStok < jumlahStokKeluar) {
          throw new Error("STOK_NOT_ENOUGH");
        }

        const stokSesudah = stok.jumlahStok - jumlahStokKeluar;
        await tx.stok.update({
          where: { id: stok.id },
          data: { jumlahStok: stokSesudah },
        });
        await tx.stokHistory.create({
          data: {
            stokId: stok.id,
            namaBarang: stok.namaBarang,
            aksi: "penjualan",
            jumlah: jumlahStokKeluar,
            stokSebelum: stok.jumlahStok,
            stokSesudah,
            keterangan: menu
              ? `Stok keluar dari penjualan ${menu.namaMenu} (${jumlahItem ?? 1}x)`
              : "Stok keluar dari transaksi pemasukan",
            userId,
          },
        });
      }

      return tx.transaksi.create({
        data: {
          tanggal: tanggal ?? new Date(),
          tipe,
          jumlah: finalJumlah,
          keterangan:
            nullableString(body.keterangan) ??
            (menu && jumlahItem ? `Penjualan ${menu.namaMenu} (${jumlahItem}x)` : null),
          metodePembayaran: nullableString(body.metodePembayaran),
          userId,
          menuId: menu?.id ?? null,
          jumlahItem: menu ? jumlahItem : null,
          stokId,
          jumlahStokKeluar: stokId ? jumlahStokKeluar : null,
        },
        include: {
          menu: { select: { id: true, namaMenu: true, harga: true } },
          stok: { select: { id: true, namaBarang: true, satuan: true } },
        },
      });
    });

    return Response.json(transaksi, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "STOK_NOT_FOUND") {
      return Response.json({ error: "Stok tidak ditemukan" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "STOK_NOT_ENOUGH") {
      return Response.json(
        { error: "Stok tidak mencukupi untuk transaksi ini" },
        { status: 400 }
      );
    }
    return Response.json(
      { error: "Gagal membuat transaksi" },
      { status: 500 }
    );
  }
}
