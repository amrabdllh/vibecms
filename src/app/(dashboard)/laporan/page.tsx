"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Download, TrendingUp, TrendingDown, Scale, Receipt, FileText } from "lucide-react";

interface Transaksi {
  id: string;
  tanggal: string;
  tipe: string;
  jumlah: number;
  keterangan: string | null;
  metodePembayaran: string | null;
}

interface ChartData {
  tanggal: string;
  pemasukan: number;
  pengeluaran: number;
  labarugi: number;
}

type PeriodType = "harian" | "mingguan" | "bulanan" | "custom";

export default function LaporanPage() {
  const [transactions, setTransactions] = useState<Transaksi[]>([]);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [period, setPeriod] = useState<PeriodType>("harian");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [totalPemasukan, setTotalPemasukan] = useState(0);
  const [totalPengeluaran, setTotalPengeluaran] = useState(0);
  const [totalLabaRugi, setTotalLabaRugi] = useState(0);
  const [totalTransaksi, setTotalTransaksi] = useState(0);

  const getDateRange = useCallback(() => {
    const now = new Date();
    const start = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);

    switch (period) {
      case "harian":
        start.setHours(0, 0, 0, 0);
        break;
      case "mingguan":
        start.setDate(now.getDate() - 7);
        start.setHours(0, 0, 0, 0);
        break;
      case "bulanan":
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        break;
      case "custom":
        if (customStart && customEnd) {
          start.setTime(new Date(customStart).getTime());
          end.setTime(new Date(customEnd).getTime());
          end.setHours(23, 59, 59, 999);
        }
        break;
    }

    return { start, end };
  }, [customEnd, customStart, period]);

  const processData = useCallback((data: Transaksi[]) => {
    const { start, end } = getDateRange();
    const filtered = data.filter((t) => {
      const date = new Date(t.tanggal);
      return date >= start && date <= end;
    });

    const pemasukan = filtered.filter((t) => t.tipe === "pemasukan").reduce((s, t) => s + t.jumlah, 0);
    const pengeluaran = filtered.filter((t) => t.tipe === "pengeluaran").reduce((s, t) => s + t.jumlah, 0);

    setTotalPemasukan(pemasukan);
    setTotalPengeluaran(pengeluaran);
    setTotalLabaRugi(pemasukan - pengeluaran);
    setTotalTransaksi(filtered.length);

    const grouped: Record<string, ChartData> = {};
    filtered.forEach((t) => {
      const date = t.tanggal.split("T")[0];
      if (!grouped[date]) {
        grouped[date] = { tanggal: date, pemasukan: 0, pengeluaran: 0, labarugi: 0 };
      }
      if (t.tipe === "pemasukan") {
        grouped[date].pemasukan += t.jumlah;
      } else {
        grouped[date].pengeluaran += t.jumlah;
      }
      grouped[date].labarugi = grouped[date].pemasukan - grouped[date].pengeluaran;
    });

    setChartData(Object.values(grouped).sort((a, b) => a.tanggal.localeCompare(b.tanggal)));
  }, [getDateRange]);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/transaksi");
      if (!res.ok) throw new Error("Gagal memuat data");
      const data: Transaksi[] = await res.json();
      setTransactions(data);
      processData(data);
      setError("");
    } catch {
      setError("Terjadi kesalahan saat memuat data laporan.");
    } finally {
      setLoading(false);
    }
  }, [processData]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchData();
  }, [fetchData]);

  function buildExportUrl(format: "xlsx" | "pdf") {
    const params = new URLSearchParams({
      format,
      periode: period,
      tanggal: new Date().toISOString().split("T")[0],
    });

    if (period === "custom") {
      params.set("start", customStart);
      params.set("end", customEnd);
    }

    return `/api/laporan/export?${params.toString()}`;
  }

  async function downloadExport(format: "xlsx" | "pdf") {
    if (period === "custom" && (!customStart || !customEnd)) {
      setError("Tanggal custom wajib diisi sebelum export.");
      return;
    }

    const res = await fetch(buildExportUrl(format));
    if (!res.ok) {
      setError("Gagal export laporan.");
      return;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-${period}-${new Date().toISOString().split("T")[0]}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const formatRupiah = (value: unknown) => {
    const num = typeof value === "number" ? value : 0;
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
  };

  const formatDate = (dateStr: unknown) => {
    if (typeof dateStr !== "string") return String(dateStr);
    return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  };

  const formatShortRupiah = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}jt`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}rb`;
    return value.toString();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Laporan Keuangan & Penjualan</h1>
        <div className="flex gap-2">
          <button
            onClick={() => void downloadExport("xlsx")}
            className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
          >
            <Download className="h-4 w-4" />
            Export .xlsx
          </button>
          <button
            onClick={() => void downloadExport("pdf")}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            <FileText className="h-4 w-4" />
            Export .pdf
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex gap-2">
            {[
              { key: "harian", label: "Harian" },
              { key: "mingguan", label: "Mingguan" },
              { key: "bulanan", label: "Bulanan" },
              { key: "custom", label: "Custom" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setPeriod(tab.key as PeriodType)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  period === tab.key
                    ? "bg-orange-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {period === "custom" && (
            <div className="flex gap-3">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
              <span className="self-center text-sm text-gray-500">s/d</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Pemasukan</p>
              <p className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">{formatRupiah(totalPemasukan)}</p>
            </div>
            <div className="rounded-full bg-green-100 p-3 dark:bg-green-900/30">
              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Pengeluaran</p>
              <p className="mt-1 text-2xl font-bold text-red-600 dark:text-red-400">{formatRupiah(totalPengeluaran)}</p>
            </div>
            <div className="rounded-full bg-red-100 p-3 dark:bg-red-900/30">
              <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Laba/Rugi</p>
              <p className={`mt-1 text-2xl font-bold ${totalLabaRugi >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                {formatRupiah(totalLabaRugi)}
              </p>
            </div>
            <div className={`rounded-full p-3 ${totalLabaRugi >= 0 ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"}`}>
              <Scale className={`h-5 w-5 ${totalLabaRugi >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Transaksi</p>
              <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{totalTransaksi}</p>
            </div>
            <div className="rounded-full bg-orange-100 p-3 dark:bg-orange-900/30">
              <Receipt className="h-5 w-5 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <p className="text-gray-500 dark:text-gray-400">Memuat grafik...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Grafik Penjualan</h2>
            {chartData.length === 0 ? (
              <p className="py-12 text-center text-gray-500 dark:text-gray-400">Tidak ada data untuk periode ini</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                  <XAxis dataKey="tanggal" tickFormatter={formatDate} className="text-xs" />
                  <YAxis tickFormatter={formatShortRupiah} className="text-xs" />
                  <Tooltip
                    formatter={formatRupiah as never}
                    labelFormatter={formatDate as never}
                    contentStyle={{ backgroundColor: "rgb(31 41 55)", border: "none", borderRadius: "8px", color: "white" }}
                  />
                  <Legend />
                  <Bar dataKey="pemasukan" name="Pemasukan" fill="#f97316" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pengeluaran" name="Pengeluaran" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Grafik Laba/Rugi</h2>
            {chartData.length === 0 ? (
              <p className="py-12 text-center text-gray-500 dark:text-gray-400">Tidak ada data untuk periode ini</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                  <XAxis dataKey="tanggal" tickFormatter={formatDate} className="text-xs" />
                  <YAxis tickFormatter={formatShortRupiah} className="text-xs" />
                  <Tooltip
                    formatter={formatRupiah as never}
                    labelFormatter={formatDate as never}
                    contentStyle={{ backgroundColor: "rgb(31 41 55)", border: "none", borderRadius: "8px", color: "white" }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="labarugi" name="Laba/Rugi" stroke="#f97316" strokeWidth={2} dot={{ fill: "#f97316" }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Detail Transaksi</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tanggal</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tipe</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Keterangan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Metode</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Memuat data...
                  </td>
                </tr>
              ) : chartData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada transaksi pada periode ini
                  </td>
                </tr>
              ) : (
                transactions
                  .filter((t) => {
                    const { start, end } = getDateRange();
                    const date = new Date(t.tanggal);
                    return date >= start && date <= end;
                  })
                  .map((t) => (
                    <tr key={t.id} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(t.tanggal)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                          t.tipe === "pemasukan"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        }`}>
                          {t.tipe === "pemasukan" ? "Pemasukan" : "Pengeluaran"}
                        </span>
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-gray-500 dark:text-gray-400">{t.keterangan ?? "-"}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{t.metodePembayaran ?? "-"}</td>
                      <td className={`px-4 py-3 font-medium ${
                        t.tipe === "pemasukan" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                      }`}>
                        {t.tipe === "pemasukan" ? "+" : "-"}{formatRupiah(t.jumlah)}
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
