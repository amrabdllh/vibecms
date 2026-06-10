"use client";

import { useState, useEffect } from "react";
import { Plus, Minus, Trash2, X, AlertTriangle, CheckCircle, Package, History } from "lucide-react";

interface Barang {
  id: string;
  namaBarang: string;
  jumlahStok: number;
  satuan: string;
  hargaBeli: number | null;
  stokMinimal: number;
}

interface StokHistory {
  id: string;
  stokId: string | null;
  namaBarang: string;
  aksi: string;
  jumlah: number;
  stokSebelum: number;
  stokSesudah: number;
  keterangan: string | null;
  createdAt: string;
  user: {
    username: string;
    namaLengkap: string | null;
    role: string;
  } | null;
}

export default function StokPage() {
  const [barang, setBarang] = useState<Barang[]>([]);
  const [histories, setHistories] = useState<StokHistory[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showStokModal, setShowStokModal] = useState<{
    barang: Barang;
    aksi: "tambah" | "kurangi";
  } | null>(null);
  const [form, setForm] = useState({
    namaBarang: "",
    jumlahStok: "",
    satuan: "",
    hargaBeli: "",
    stokMinimal: "5",
  });
  const [stokQty, setStokQty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      setError("");
      const [stokRes, historyRes] = await Promise.all([
        fetch("/api/stok"),
        fetch("/api/stok-history"),
      ]);
      if (!stokRes.ok || !historyRes.ok) throw new Error("Gagal memuat data");
      const [stokData, historyData] = await Promise.all([
        stokRes.json(),
        historyRes.json(),
      ]);
      setBarang(stokData);
      setHistories(historyData);
    } catch {
      setError("Terjadi kesalahan saat memuat data stok.");
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setForm({ namaBarang: "", jumlahStok: "", satuan: "", hargaBeli: "", stokMinimal: "5" });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      namaBarang: form.namaBarang,
      jumlahStok: Number(form.jumlahStok),
      satuan: form.satuan || "kg",
      hargaBeli: form.hargaBeli ? Number(form.hargaBeli) : null,
      stokMinimal: Number(form.stokMinimal),
    };
    await fetch("/api/stok", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setShowModal(false);
    fetchData();
  }

  async function handleStokSubmit() {
    if (!showStokModal) return;
    const qty = Number(stokQty);
    if (qty <= 0) return;

    const { barang: b, aksi } = showStokModal;
    const newStok =
      aksi === "tambah" ? b.jumlahStok + qty : Math.max(0, b.jumlahStok - qty);

    await fetch(`/api/stok/${b.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        namaBarang: b.namaBarang,
        jumlahStok: newStok,
        satuan: b.satuan,
        hargaBeli: b.hargaBeli,
        stokMinimal: b.stokMinimal,
      }),
    });
    setShowStokModal(null);
    setStokQty("");
    fetchData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus barang ini?")) return;
    await fetch(`/api/stok/${id}`, { method: "DELETE" });
    fetchData();
  }

  const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);

  const formatDateTime = (value: string) =>
    new Date(value).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  function getActionBadge(aksi: string) {
    const styles: Record<string, string> = {
      tambah: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      buat: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      kurangi: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      penjualan: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      hapus: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      ubah: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
    };
    return styles[aksi] ?? styles.ubah;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manajemen Stok Barang</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Barang Baru
        </button>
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
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Nama Barang</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Jumlah Stok</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Stok Minimal</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Satuan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Harga Beli per Satuan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Status Stok</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Memuat data...
                  </td>
                </tr>
              ) : barang.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Belum ada barang
                  </td>
                </tr>
              ) : (
                barang.map((b, index) => {
                  const isLow = b.jumlahStok <= b.stokMinimal;
                  return (
                    <tr key={b.id} className="border-b border-gray-100 dark:border-gray-800">
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{index + 1}</td>
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-gray-400" />
                          {b.namaBarang}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-lg font-bold ${
                            isLow ? "text-red-600 dark:text-red-400" : "text-gray-900 dark:text-white"
                          }`}
                        >
                          {b.jumlahStok}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{b.stokMinimal}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{b.satuan}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatRupiah(b.hargaBeli ?? 0)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                            isLow
                              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                              : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          }`}
                        >
                          {isLow ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                          {isLow ? "Stok Rendah" : "Aman"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setShowStokModal({ barang: b, aksi: "tambah" });
                              setStokQty("");
                            }}
                            className="rounded-lg p-1.5 text-green-600 transition-colors hover:bg-green-50 dark:hover:bg-green-900/20"
                            title="Tambah Stok"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              setShowStokModal({ barang: b, aksi: "kurangi" });
                              setStokQty("");
                            }}
                            className="rounded-lg p-1.5 text-orange-600 transition-colors hover:bg-orange-50 dark:hover:bg-orange-900/20"
                            title="Kurangi Stok"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(b.id)}
                            className="rounded-lg p-1.5 text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-2 border-b border-gray-200 px-5 py-4 dark:border-gray-700">
          <History className="h-5 w-5 text-orange-500" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Riwayat Perubahan Stok</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Waktu</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Barang</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Aksi</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Perubahan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Stok</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">User</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                    Memuat riwayat stok...
                  </td>
                </tr>
              ) : histories.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                    Belum ada riwayat perubahan stok
                  </td>
                </tr>
              ) : (
                histories.map((history) => (
                  <tr key={history.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {formatDateTime(history.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {history.namaBarang}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getActionBadge(history.aksi)}`}>
                        {history.aksi}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {history.jumlah}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {history.stokSebelum} &rarr; {history.stokSesudah}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {history.user?.namaLengkap ?? history.user?.username ?? "-"}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {history.user?.role ?? "-"}
                      </p>
                    </td>
                    <td className="max-w-[260px] truncate px-4 py-3 text-gray-500 dark:text-gray-400">
                      {history.keterangan ?? "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Tambah Barang Baru</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nama Barang</label>
                <input
                  type="text"
                  value={form.namaBarang}
                  onChange={(e) => setForm({ ...form, namaBarang: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Jumlah Stok Awal</label>
                  <input
                    type="number"
                    value={form.jumlahStok}
                    onChange={(e) => setForm({ ...form, jumlahStok: e.target.value })}
                    required
                    min={0}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Stok Minimal</label>
                  <input
                    type="number"
                    value={form.stokMinimal}
                    onChange={(e) => setForm({ ...form, stokMinimal: e.target.value })}
                    required
                    min={0}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Satuan</label>
                  <input
                    type="text"
                    value={form.satuan}
                    onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                    placeholder="pcs, kg, liter"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Harga Beli per Satuan (Rp)</label>
                  <input
                    type="number"
                    value={form.hargaBeli}
                    onChange={(e) => setForm({ ...form, hargaBeli: e.target.value })}
                    min={0}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700"
                >
                  Simpan Barang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showStokModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {showStokModal.aksi === "tambah" ? "Tambah Stok" : "Kurangi Stok"} -{" "}
                {showStokModal.barang.namaBarang}
              </h2>
              <button onClick={() => setShowStokModal(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Stok saat ini:{" "}
              <span className="font-bold text-gray-900 dark:text-white">
                {showStokModal.barang.jumlahStok} {showStokModal.barang.satuan}
              </span>
            </p>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Jumlah ({showStokModal.barang.satuan})
                </label>
                <input
                  type="number"
                  value={stokQty}
                  onChange={(e) => setStokQty(e.target.value)}
                  min={1}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowStokModal(null)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Batal
                </button>
                <button
                  onClick={handleStokSubmit}
                  className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${
                    showStokModal.aksi === "tambah"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-orange-600 hover:bg-orange-700"
                  }`}
                >
                  {showStokModal.aksi === "tambah" ? "Tambah" : "Kurangi"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
