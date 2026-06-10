"use client";

import { useState, useEffect } from "react";
import { Plus, TrendingUp, TrendingDown, Scale } from "lucide-react";
import { useSession } from "next-auth/react";

interface Transaksi {
  id: string;
  tanggal: string;
  tipe: "pemasukan" | "pengeluaran";
  jumlah: number;
  keterangan: string | null;
  metodePembayaran: string | null;
}

interface MenuItem {
  id: string;
  namaMenu: string;
  harga: number;
  statusAktif: boolean;
}

interface StokItem {
  id: string;
  namaBarang: string;
  jumlahStok: number;
  satuan: string;
}

interface Ringkasan {
  pemasukan: number;
  pengeluaran: number;
  labarugi: number;
}

export default function TransaksiPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [form, setForm] = useState({
    tanggal: new Date().toISOString().split("T")[0],
    tipe: "pemasukan" as "pemasukan" | "pengeluaran",
    jumlah: "",
    keterangan: "",
    metodePembayaran: "Cash",
    menuId: "",
    jumlahItem: "1",
    stokId: "",
    jumlahStokKeluar: "",
  });
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [stokItems, setStokItems] = useState<StokItem[]>([]);
  const [ringkasan, setRingkasan] = useState<Ringkasan>({ pemasukan: 0, pengeluaran: 0, labarugi: 0 });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchRingkasan();
      fetchOptions();
    }
  }, [sessionStatus]);

  async function fetchOptions() {
    try {
      const [menuRes, stokRes] = await Promise.all([
        fetch("/api/menu"),
        fetch("/api/stok"),
      ]);
      if (menuRes.ok) {
        const menuData: MenuItem[] = await menuRes.json();
        setMenus(menuData.filter((menu) => menu.statusAktif));
      }
      if (stokRes.ok) {
        const stokData: StokItem[] = await stokRes.json();
        setStokItems(stokData);
      }
    } catch {
      setMenus([]);
      setStokItems([]);
    }
  }

  async function fetchRingkasan() {
    try {
      setLoading(true);
      const res = await fetch("/api/transaksi");
      if (!res.ok) throw new Error("Gagal memuat data");
      const data: Transaksi[] = await res.json();
      const today = new Date().toISOString().split("T")[0];
      const todayData = data.filter((t) => t.tanggal.startsWith(today));
      const pemasukan = todayData.filter((t) => t.tipe === "pemasukan").reduce((sum, t) => sum + t.jumlah, 0);
      const pengeluaran = todayData.filter((t) => t.tipe === "pengeluaran").reduce((sum, t) => sum + t.jumlah, 0);
      setRingkasan({ pemasukan, pengeluaran, labarugi: pemasukan - pengeluaran });
    } catch {
      setError("Gagal memuat ringkasan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const userId = session?.user?.id;
    if (!userId) {
      setError("Sesi belum siap. Silakan tunggu sebentar.");
      setSubmitting(false);
      return;
    }

    try {
      const selectedMenu = menus.find((menu) => menu.id === form.menuId);
      const body = {
        tanggal: form.tanggal,
        tipe: form.tipe,
        jumlah: selectedMenu
          ? selectedMenu.harga * Number(form.jumlahItem || 1)
          : Number(form.jumlah),
        keterangan: form.keterangan || null,
        metodePembayaran: form.metodePembayaran,
        menuId: form.tipe === "pemasukan" ? form.menuId || null : null,
        jumlahItem:
          form.tipe === "pemasukan" && form.menuId
            ? Number(form.jumlahItem)
            : null,
        stokId: form.tipe === "pemasukan" ? form.stokId || null : null,
        jumlahStokKeluar:
          form.tipe === "pemasukan" && form.stokId
            ? Number(form.jumlahStokKeluar)
            : null,
        userId,
      };

      const res = await fetch("/api/transaksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("Gagal menyimpan transaksi");

      setSuccess("Transaksi berhasil disimpan!");
      setForm({
        tanggal: new Date().toISOString().split("T")[0],
        tipe: "pemasukan",
        jumlah: "",
        keterangan: "",
        metodePembayaran: "Cash",
        menuId: "",
        jumlahItem: "1",
        stokId: "",
        jumlahStokKeluar: "",
      });
      fetchRingkasan();
      fetchOptions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);

  const selectedMenu = menus.find((menu) => menu.id === form.menuId);
  const selectedStok = stokItems.find((item) => item.id === form.stokId);
  const menuTotal = selectedMenu
    ? selectedMenu.harga * Number(form.jumlahItem || 1)
    : 0;

  if (sessionStatus === "loading") {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="text-gray-500 dark:text-gray-400">Memuat sesi...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Catat Transaksi Baru</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Masukkan data transaksi keuangan baru</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Form Transaksi</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tanggal</label>
                <input
                  type="date"
                  value={form.tanggal}
                  onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipe Transaksi</label>
                <div className="flex gap-4">
                  <label
                    className={`flex flex-1 cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
                      form.tipe === "pemasukan"
                        ? "border-orange-500 bg-orange-50 dark:border-orange-500 dark:bg-orange-900/20"
                        : "border-gray-200 dark:border-gray-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="tipe"
                      value="pemasukan"
                      checked={form.tipe === "pemasukan"}
                      onChange={() => setForm({ ...form, tipe: "pemasukan" })}
                      className="h-4 w-4 text-orange-600 focus:ring-orange-500"
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Pemasukan</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Uang masuk</p>
                    </div>
                  </label>
                  <label
                    className={`flex flex-1 cursor-pointer items-center gap-3 rounded-lg border p-4 transition-colors ${
                      form.tipe === "pengeluaran"
                        ? "border-orange-500 bg-orange-50 dark:border-orange-500 dark:bg-orange-900/20"
                        : "border-gray-200 dark:border-gray-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="tipe"
                      value="pengeluaran"
                      checked={form.tipe === "pengeluaran"}
                      onChange={() =>
                        setForm({
                          ...form,
                          tipe: "pengeluaran",
                          menuId: "",
                          jumlahItem: "1",
                          stokId: "",
                          jumlahStokKeluar: "",
                        })
                      }
                      className="h-4 w-4 text-orange-600 focus:ring-orange-500"
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Pengeluaran</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Uang keluar</p>
                    </div>
                  </label>
                </div>
              </div>

              {form.tipe === "pemasukan" && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Menu Terjual
                    </label>
                    <select
                      value={form.menuId}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          menuId: e.target.value,
                          jumlah: e.target.value ? "" : form.jumlah,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Tanpa menu / input manual</option>
                      {menus.map((menu) => (
                        <option key={menu.id} value={menu.id}>
                          {menu.namaMenu} - {formatRupiah(menu.harga)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Jumlah Item
                    </label>
                    <input
                      type="number"
                      value={form.jumlahItem}
                      onChange={(e) => setForm({ ...form, jumlahItem: e.target.value })}
                      disabled={!form.menuId}
                      min={1}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100 disabled:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-900"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Jumlah (Rp)</label>
                <input
                  type="number"
                  value={selectedMenu ? menuTotal : form.jumlah}
                  onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
                  required={!selectedMenu}
                  disabled={Boolean(selectedMenu)}
                  min={0}
                  placeholder="0"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100 disabled:text-gray-500 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-900"
                />
                {selectedMenu && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Otomatis: {formatRupiah(selectedMenu.harga)} x {Number(form.jumlahItem || 1)} item.
                  </p>
                )}
              </div>

              {form.tipe === "pemasukan" && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Stok yang Dikurangi
                    </label>
                    <select
                      value={form.stokId}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          stokId: e.target.value,
                          jumlahStokKeluar: e.target.value ? form.jumlahStokKeluar : "",
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Tidak mengurangi stok</option>
                      {stokItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.namaBarang} - sisa {item.jumlahStok} {item.satuan}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Jumlah Stok Keluar
                    </label>
                    <input
                      type="number"
                      value={form.jumlahStokKeluar}
                      onChange={(e) => setForm({ ...form, jumlahStokKeluar: e.target.value })}
                      disabled={!form.stokId}
                      min={1}
                      max={selectedStok?.jumlahStok}
                      placeholder={selectedStok ? selectedStok.satuan : "0"}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100 disabled:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:disabled:bg-gray-900"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Keterangan</label>
                <textarea
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  rows={3}
                  placeholder="Deskripsi transaksi..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Metode Pembayaran</label>
                <select
                  value={form.metodePembayaran}
                  onChange={(e) => setForm({ ...form, metodePembayaran: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                >
                  <option value="Cash">Cash</option>
                  <option value="QRIS">QRIS</option>
                  <option value="Transfer">Transfer</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-orange-700 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {submitting ? "Menyimpan..." : "Simpan Transaksi"}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Ringkasan Hari Ini</h2>

            {loading ? (
              <p className="text-center text-sm text-gray-500 dark:text-gray-400">Memuat...</p>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Pemasukan</span>
                  </div>
                  <p className="mt-1 text-xl font-bold text-green-600 dark:text-green-400">{formatRupiah(ringkasan.pemasukan)}</p>
                </div>

                <div className="rounded-lg bg-red-50 p-4 dark:bg-red-900/20">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Pengeluaran</span>
                  </div>
                  <p className="mt-1 text-xl font-bold text-red-600 dark:text-red-400">{formatRupiah(ringkasan.pengeluaran)}</p>
                </div>

                <div
                  className={`rounded-lg p-4 ${
                    ringkasan.labarugi >= 0
                      ? "bg-orange-50 dark:bg-orange-900/20"
                      : "bg-gray-50 dark:bg-gray-700/30"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Scale
                      className={`h-5 w-5 ${
                        ringkasan.labarugi >= 0
                          ? "text-orange-600 dark:text-orange-400"
                          : "text-gray-500"
                      }`}
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Laba/Rugi</span>
                  </div>
                  <p
                    className={`mt-1 text-xl font-bold ${
                      ringkasan.labarugi >= 0
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-gray-500"
                    }`}
                  >
                    {formatRupiah(ringkasan.labarugi)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
