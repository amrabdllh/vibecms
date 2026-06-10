import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!["Admin", "Owner"].includes(session.user.role)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const periode = searchParams.get("periode") || "harian";
    const tanggal = searchParams.get("tanggal") || "";

    const now = tanggal ? new Date(tanggal) : new Date();

    let startDate: Date;
    let endDate: Date;
    let label: string;

    switch (periode) {
      case "harian": {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
        label = `${now.getDate()} ${now.toLocaleString("id-ID", { month: "long" })} ${now.getFullYear()}`;
        break;
      }
      case "mingguan": {
        const dayOfWeek = now.getDay();
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        startDate = new Date(now);
        startDate.setDate(now.getDate() + mondayOffset);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
        const endLabel = new Date(endDate);
        label = `${startDate.getDate()} ${startDate.toLocaleString("id-ID", { month: "short" })} - ${endLabel.getDate()} ${endLabel.toLocaleString("id-ID", { month: "short" })} ${endLabel.getFullYear()}`;
        break;
      }
      case "bulanan": {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        label = now.toLocaleString("id-ID", { month: "long", year: "numeric" });
        break;
      }
      default:
        return Response.json(
          { error: "periode harus berupa 'harian', 'mingguan', atau 'bulanan'" },
          { status: 400 }
        );
    }

    const [pemasukan, pengeluaran, transaksi] = await Promise.all([
      prisma.transaksi.aggregate({
        where: {
          tipe: "pemasukan",
          tanggal: { gte: startDate, lte: endDate },
        },
        _sum: { jumlah: true },
        _count: true,
      }),
      prisma.transaksi.aggregate({
        where: {
          tipe: "pengeluaran",
          tanggal: { gte: startDate, lte: endDate },
        },
        _sum: { jumlah: true },
        _count: true,
      }),
      prisma.transaksi.findMany({
        where: {
          tanggal: { gte: startDate, lte: endDate },
        },
        orderBy: { tanggal: "desc" },
        include: {
          user: { select: { namaLengkap: true, username: true } },
        },
      }),
    ]);

    const totalPemasukan = pemasukan._sum.jumlah || 0;
    const totalPengeluaran = pengeluaran._sum.jumlah || 0;
    const labaRugi = totalPemasukan - totalPengeluaran;

    return Response.json({
      periode,
      label,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      totalPemasukan,
      jumlahPemasukan: pemasukan._count,
      totalPengeluaran,
      jumlahPengeluaran: pengeluaran._count,
      labaRugi,
      transaksi,
    });
  } catch (error) {
    return Response.json(
      { error: "Gagal mengambil data laporan" },
      { status: 500 }
    );
  }
}
