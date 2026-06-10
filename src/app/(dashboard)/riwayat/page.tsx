"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Trash2, Eye, ChevronLeft, ChevronRight, Filter } from "lucide-react";

interface Transaksi {
  id: string;
  tanggal: string;
  tipe: "pemasukan" | "pengeluaran";
  jumlah: number;
  keterangan: string | null;
  metodePembayaran: string | null;
  jumlahItem: number | null;
  jumlahStokKeluar: number | null;
  menu?: { id: string; namaMenu: string; harga: number } | null;
  stok?: { id: string; namaBarang: string; satuan: string } | null;
  user?: { id: string; namaLengkap: string | null; username: string } | null;
}

const ITEMS_PER_PAGE = 10;

export default function RiwayatPage() {
  const [transactions, setTransactions] = useState<Transaksi[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStart, setFilterStart] = useState("");
  const [filterEnd, setFilterEnd] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDetail, setShowDetail] = useState<Transaksi | null>(null);

  const filtered = useMemo(() => {
    let result = [...transactions];
    if (filterStart) {
      const start = new Date(filterStart);
      start.setHours(0, 0, 0, 0);
      result = result.filter((t) => new Date(t.tanggal) >= start);
    }
    if (filterEnd) {
      const end = new Date(filterEnd);
      end.setHours(23, 59, 59, 999);
      result = result.filter((t) => new Date(t.tanggal) <= end);
    }
    return result;
  }, [filterStart, filterEnd, transactions]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedData = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/transaksi");
      if (!res.ok) throw new Error("Gagal memuat data");
      const data = await res.json();
      setTransactions(data);
      setError("");
    } catch {
      setError("Terjadi kesalahan saat memuat data transaksi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchData();
  }, [fetchData]);

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus transaksi ini?")) return;
    await fetch(`/api/transaksi/${id}`, { method: "DELETE" });
    fetchData();
  }

  function handleExport() {
    const headers = ["Tanggal", "Tipe", "Menu", "Qty", "Stok Keluar", "Jumlah", "Metode", "Keterangan"];
    const rows = filtered.map((t) => [
      t.tanggal,
      t.tipe,
      t.menu?.namaMenu ?? "",
      t.jumlahItem ?? "",
      t.stok ? `${t.stok.namaBarang} (${t.jumlahStokKeluar ?? 0} ${t.stok.satuan})` : "",
      t.jumlah,
      t.metodePembayaran ?? "",
      t.keterangan ?? "",
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `riwayat-transaksi-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  const getUserName = (t: Transaksi) => t.user?.namaLengkap ?? t.user?.username ?? "-";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Riwayat Transaksi</h1>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              <Filter className="mr-1 inline h-3 w-3" />
              Dari Tanggal
            </label>
            <input
              type="date"
              value={filterStart}
              onChange={(e) => {
                setFilterStart(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Sampai Tanggal</label>
            <input
              type="date"
              value={filterEnd}
              onChange={(e) => {
                setFilterEnd(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <button
            onClick={() => {
              setFilterStart("");
              setFilterEnd("");
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Reset
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">No</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tanggal</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tipe</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Menu / Stok</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Keterangan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Jumlah</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Metode</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">User</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Memuat data...
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada transaksi ditemukan
                  </td>
                </tr>
              ) : (
                paginatedData.map((t, index) => (
                  <tr key={t.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(t.tanggal)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                          t.tipe === "pemasukan"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        }`}
                      >
                        {t.tipe === "pemasukan" ? "Pemasukan" : "Pengeluaran"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {t.menu?.namaMenu ?? "-"}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t.menu && t.jumlahItem ? `${t.jumlahItem} item` : ""}
                        {t.stok && t.jumlahStokKeluar
                          ? `${t.menu && t.jumlahItem ? " | " : ""}${t.stok.namaBarang}: ${t.jumlahStokKeluar} ${t.stok.satuan}`
                          : ""}
                      </p>
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-gray-500 dark:text-gray-400">
                      {t.keterangan ?? "-"}
                    </td>
                    <td
                      className={`px-4 py-3 font-medium ${
                        t.tipe === "pemasukan"
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {t.tipe === "pemasukan" ? "+" : "-"}
                      {formatRupiah(t.jumlah)}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{t.metodePembayaran ?? "-"}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{getUserName(t)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setShowDetail(t)}
                          className="rounded-lg p-1.5 text-orange-600 transition-colors hover:bg-orange-50 dark:hover:bg-orange-900/20"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          className="rounded-lg p-1.5 text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Menampilkan {(currentPage - 1) * ITEMS_PER_PAGE + 1}-
              {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} dari {filtered.length}{" "}
              transaksi
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {showDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setShowDetail(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Detail Transaksi</h2>
            <div className="space-y-3">
              <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">Tanggal</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatDate(showDetail.tanggal)}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">Tipe</span>
                <span
                  className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                    showDetail.tipe === "pemasukan"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  }`}
                >
                  {showDetail.tipe === "pemasukan" ? "Pemasukan" : "Pengeluaran"}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">Jumlah</span>
                <span
                  className={`text-sm font-bold ${
                    showDetail.tipe === "pemasukan" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {formatRupiah(showDetail.jumlah)}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">Metode</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {showDetail.metodePembayaran ?? "-"}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">Menu</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {showDetail.menu
                    ? `${showDetail.menu.namaMenu} (${showDetail.jumlahItem ?? 1}x)`
                    : "-"}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">Stok Keluar</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {showDetail.stok && showDetail.jumlahStokKeluar
                    ? `${showDetail.stok.namaBarang}: ${showDetail.jumlahStokKeluar} ${showDetail.stok.satuan}`
                    : "-"}
                </span>
              </div>
              <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">User</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {getUserName(showDetail)}
                </span>
              </div>
              <div>
                <span className="text-sm text-gray-500 dark:text-gray-400">Keterangan</span>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">{showDetail.keterangan ?? "-"}</p>
              </div>
            </div>
            <button
              onClick={() => setShowDetail(null)}
              className="mt-6 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
