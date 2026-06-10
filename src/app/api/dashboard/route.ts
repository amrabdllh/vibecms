import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isKasir = session.user.role === "Kasir";
    const transaksiScope = isKasir ? { userId: session.user.id } : {};
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const [
      pemasukanHariIni,
      pengeluaranHariIni,
      totalTransaksiBulanIni,
      stokRendah,
      recentTransactions,
      pemasukanBulan,
      pengeluaranBulan,
    ] = await Promise.all([
      prisma.transaksi.aggregate({
        where: {
          ...transaksiScope,
          tipe: "pemasukan",
          tanggal: { gte: startOfDay, lte: endOfDay },
        },
        _sum: { jumlah: true },
      }),
      prisma.transaksi.aggregate({
        where: {
          ...transaksiScope,
          tipe: "pengeluaran",
          tanggal: { gte: startOfDay, lte: endOfDay },
        },
        _sum: { jumlah: true },
      }),
      prisma.transaksi.count({
        where: {
          ...transaksiScope,
          tanggal: { gte: startOfMonth, lte: endOfMonth },
        },
      }),
      prisma.stok.findMany(),
      prisma.transaksi.findMany({
        where: transaksiScope,
        take: 10,
        orderBy: { tanggal: "desc" },
        include: {
          user: { select: { namaLengkap: true, username: true } },
        },
      }),
      prisma.transaksi.aggregate({
        where: {
          ...transaksiScope,
          tipe: "pemasukan",
          tanggal: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { jumlah: true },
      }),
      prisma.transaksi.aggregate({
        where: {
          ...transaksiScope,
          tipe: "pengeluaran",
          tanggal: { gte: startOfMonth, lte: endOfMonth },
        },
        _sum: { jumlah: true },
      }),
    ]);

    const totalPemasukanHariIni = pemasukanHariIni._sum.jumlah || 0;
    const totalPengeluaranHariIni = pengeluaranHariIni._sum.jumlah || 0;
    const labaRugiHariIni = totalPemasukanHariIni - totalPengeluaranHariIni;

    const jumlahStokRendah = stokRendah.filter(
      (item) => item.jumlahStok <= item.stokMinimal
    ).length;

    const totalPemasukanBulan = pemasukanBulan._sum.jumlah || 0;
    const totalPengeluaranBulan = pengeluaranBulan._sum.jumlah || 0;

    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

      const [pemasukan, pengeluaran] = await Promise.all([
        prisma.transaksi.aggregate({
          where: { ...transaksiScope, tipe: "pemasukan", tanggal: { gte: dayStart, lte: dayEnd } },
          _sum: { jumlah: true },
        }),
        prisma.transaksi.aggregate({
          where: { ...transaksiScope, tipe: "pengeluaran", tanggal: { gte: dayStart, lte: dayEnd } },
          _sum: { jumlah: true },
        }),
      ]);

      chartData.push({
        tanggal: dayStart.toISOString().split("T")[0],
        pemasukan: pemasukan._sum.jumlah || 0,
        pengeluaran: pengeluaran._sum.jumlah || 0,
      });
    }

    return Response.json({
      totalPemasukanHariIni,
      totalPengeluaranHariIni,
      labaRugiHariIni,
      stokRendahCount: jumlahStokRendah,
      totalTransaksiBulanIni,
      totalPemasukanBulan,
      totalPengeluaranBulan,
      labaRugiBulan: totalPemasukanBulan - totalPengeluaranBulan,
      recentTransactions,
      chartData,
    });
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data dashboard" },
      { status: 500 }
    );
  }
}
