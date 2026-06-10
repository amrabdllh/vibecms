import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Receipt,
  Plus,
  UtensilsCrossed,
  Package,
  FileText,
} from "lucide-react";
import SalesChart from "./SalesChart";
import RecentTransactions from "./RecentTransactions";

async function getDashboardData() {
  const session = await auth();
  if (!session) redirect("/login");

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999);

  const [todayTransactions, monthTransactions, stokItems, recentTransactions] =
    await Promise.all([
      prisma.transaksi.aggregate({
        where: {
          tanggal: { gte: today, lt: tomorrow },
          tipe: "pemasukan",
        },
        _sum: { jumlah: true },
      }),
      prisma.transaksi.aggregate({
        where: {
          tanggal: { gte: startOfMonth, lt: endOfMonth },
        },
        _count: true,
      }),
      prisma.stok.findMany({
        select: { id: true, namaBarang: true, jumlahStok: true, stokMinimal: true },
      }),
      prisma.transaksi.findMany({
        take: 5,
        orderBy: { tanggal: "desc" },
        include: { user: { select: { namaLengkap: true } } },
      }),
    ]);

  const todayExpenses = await prisma.transaksi.aggregate({
    where: {
      tanggal: { gte: today, lt: tomorrow },
      tipe: "pengeluaran",
    },
    _sum: { jumlah: true },
  });

  const penjualanHariIni = todayTransactions._sum.jumlah ?? 0;
  const pengeluaranHariIni = todayExpenses._sum.jumlah ?? 0;
  const labaRugiHariIni = penjualanHariIni - pengeluaranHariIni;
  const stokRendah = stokItems.filter((s) => s.jumlahStok <= s.stokMinimal).length;
  const chartData = await Promise.all(
    Array.from({ length: 7 }, async (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const aggregate = await prisma.transaksi.aggregate({
        where: {
          tipe: "pemasukan",
          tanggal: { gte: dayStart, lte: dayEnd },
        },
        _sum: { jumlah: true },
      });

      return {
        tanggal: dayStart.toLocaleDateString("id-ID", { weekday: "short" }),
        penjualan: aggregate._sum.jumlah ?? 0,
      };
    })
  );

  return {
    penjualanHariIni,
    labaRugiHariIni,
    stokRendah,
    totalTransaksiBulanIni: monthTransactions._count,
    recentTransactions,
    chartData,
    userName: session.user?.name ?? "Admin",
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Selamat Datang, {data.userName}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Berikut ringkasan aktivitas hari ini
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Penjualan Hari Ini</p>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{formatRupiah(data.penjualanHariIni)}</p>
            </div>
            <div className="rounded-full bg-green-100 p-3 dark:bg-green-900/30">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Laba Rugi Hari Ini</p>
              <p className={`mt-1 text-2xl font-bold ${data.labaRugiHariIni >= 0 ? "text-green-600" : "text-red-600"}`}>
                {formatRupiah(data.labaRugiHariIni)}
              </p>
            </div>
            <div className={`rounded-full p-3 ${data.labaRugiHariIni >= 0 ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"}`}>
              {data.labaRugiHariIni >= 0 ? (
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              ) : (
                <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Stok Rendah</p>
              <p className="mt-1 text-2xl font-bold text-orange-600">{data.stokRendah} Item</p>
            </div>
            <div className="rounded-full bg-orange-100 p-3 dark:bg-orange-900/30">
              <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Transaksi Bulan Ini</p>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{data.totalTransaksiBulanIni} Transaksi</p>
            </div>
            <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/30">
              <Receipt className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Grafik Penjualan 7 Hari Terakhir</h2>
            <SalesChart data={data.chartData} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                href="/transaksi"
                className="flex items-center gap-3 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                Catat Transaksi Baru
              </Link>
              <Link
                href="/menu"
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                <UtensilsCrossed className="h-4 w-4" />
                Tambah Menu
              </Link>
              <Link
                href="/stok"
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                <Package className="h-4 w-4" />
                Update Stok
              </Link>
              <Link
                href="/laporan"
                className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                <FileText className="h-4 w-4" />
                Generate Laporan
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Transaksi Terakhir</h2>
        <RecentTransactions transactions={data.recentTransactions} />
      </div>
    </div>
  );
}
