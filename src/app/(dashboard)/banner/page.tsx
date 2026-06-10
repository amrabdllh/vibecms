"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, X, ChevronLeft, ChevronRight } from "lucide-react";
import ImageUploadField from "@/components/image-upload-field";

interface Banner {
  id: string;
  gambar: string | null;
  judul: string;
  deskripsi: string | null;
  tanggalMulai: string | null;
  tanggalBerakhir: string | null;
  aktif: boolean;
}

const ITEMS_PER_PAGE = 10;

export default function BannerPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [form, setForm] = useState({ judul: "", gambar: "", deskripsi: "", tanggalMulai: "", tanggalBerakhir: "", aktif: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const totalPages = Math.ceil(banners.length / ITEMS_PER_PAGE);
  const paginatedData = banners.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("/api/banner");
      if (!res.ok) throw new Error("Gagal memuat data");
      const data = await res.json();
      setBanners(data);
    } catch {
      setError("Terjadi kesalahan saat memuat data banner.");
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditingBanner(null);
    setForm({
      judul: "",
      gambar: "",
      deskripsi: "",
      tanggalMulai: new Date().toISOString().split("T")[0],
      tanggalBerakhir: "",
      aktif: true,
    });
    setShowModal(true);
  }

  function openEdit(banner: Banner) {
    setEditingBanner(banner);
    setForm({
      judul: banner.judul,
      gambar: banner.gambar ?? "",
      deskripsi: banner.deskripsi ?? "",
      tanggalMulai: banner.tanggalMulai ? banner.tanggalMulai.split("T")[0] : "",
      tanggalBerakhir: banner.tanggalBerakhir ? banner.tanggalBerakhir.split("T")[0] : "",
      aktif: banner.aktif,
    });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      judul: form.judul,
      gambar: form.gambar || null,
      deskripsi: form.deskripsi || null,
      tanggalMulai: form.tanggalMulai || null,
      tanggalBerakhir: form.tanggalBerakhir || null,
      aktif: form.aktif,
    };

    const url = editingBanner ? `/api/banner/${editingBanner.id}` : "/api/banner";
    const method = editingBanner ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setShowModal(false);
    fetchData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus banner ini?")) return;
    await fetch(`/api/banner/${id}`, { method: "DELETE" });
    fetchData();
  }

  async function toggleStatus(banner: Banner) {
    const body = {
      judul: banner.judul,
      gambar: banner.gambar,
      deskripsi: banner.deskripsi,
      tanggalMulai: banner.tanggalMulai,
      tanggalBerakhir: banner.tanggalBerakhir,
      aktif: !banner.aktif,
    };
    await fetch(`/api/banner/${banner.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    fetchData();
  }

  function formatDate(dateStr: string | null) {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Daftar Banner Promo</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Banner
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
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Gambar</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Judul</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tanggal Mulai</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tanggal Berakhir</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Memuat data...
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Belum ada banner
                  </td>
                </tr>
              ) : (
                paginatedData.map((banner) => (
                  <tr key={banner.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3">
                      {banner.gambar ? (
                        <Image src={banner.gambar} alt={banner.judul} width={80} height={48} className="h-12 w-20 rounded-lg object-cover" />
                      ) : (
                        <div className="flex h-12 w-20 items-center justify-center rounded-lg bg-gray-200 text-xs text-gray-400 dark:bg-gray-700">
                          N/A
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{banner.judul}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(banner.tanggalMulai)}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(banner.tanggalBerakhir)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStatus(banner)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          banner.aktif ? "bg-orange-600" : "bg-gray-300 dark:bg-gray-600"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg transition-transform ${
                            banner.aktif ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                      <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                        {banner.aktif ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(banner)} className="rounded-lg p-1.5 text-orange-600 transition-colors hover:bg-orange-50 dark:hover:bg-orange-900/20">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(banner.id)} className="rounded-lg p-1.5 text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20">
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
              Halaman {currentPage} dari {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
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

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingBanner ? "Edit Banner" : "Tambah Banner Baru"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <ImageUploadField
                label="Gambar Banner"
                value={form.gambar}
                onChange={(gambar) => setForm({ ...form, gambar })}
                previewAlt={form.judul || "Preview banner"}
              />
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Judul</label>
                <input
                  type="text"
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Deskripsi</label>
                <textarea
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tanggal Mulai</label>
                  <input
                    type="date"
                    value={form.tanggalMulai}
                    onChange={(e) => setForm({ ...form, tanggalMulai: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tanggal Berakhir</label>
                  <input
                    type="date"
                    value={form.tanggalBerakhir}
                    onChange={(e) => setForm({ ...form, tanggalBerakhir: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.aktif}
                  onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <label className="text-sm text-gray-700 dark:text-gray-300">Aktif</label>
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
                  {editingBanner ? "Simpan Perubahan" : "Tambah Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
