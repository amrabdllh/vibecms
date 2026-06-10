"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, X, ChevronLeft, ChevronRight, Star } from "lucide-react";
import ImageUploadField from "@/components/image-upload-field";

interface Testimoni {
  id: string;
  foto: string | null;
  namaPelanggan: string;
  rating: number;
  isi: string;
  statusTampil: boolean;
}

const ITEMS_PER_PAGE = 10;

export default function TestimoniPage() {
  const [testimonis, setTestimonis] = useState<Testimoni[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingTestimoni, setEditingTestimoni] = useState<Testimoni | null>(null);
  const [form, setForm] = useState({ namaPelanggan: "", rating: 5, isi: "", foto: "", statusTampil: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const totalPages = Math.ceil(testimonis.length / ITEMS_PER_PAGE);
  const paginatedData = testimonis.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("/api/testimoni");
      if (!res.ok) throw new Error("Gagal memuat data");
      const data = await res.json();
      setTestimonis(data);
    } catch {
      setError("Terjadi kesalahan saat memuat data testimoni.");
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditingTestimoni(null);
    setForm({ namaPelanggan: "", rating: 5, isi: "", foto: "", statusTampil: true });
    setShowModal(true);
  }

  function openEdit(item: Testimoni) {
    setEditingTestimoni(item);
    setForm({
      namaPelanggan: item.namaPelanggan,
      rating: item.rating,
      isi: item.isi,
      foto: item.foto ?? "",
      statusTampil: item.statusTampil,
    });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      namaPelanggan: form.namaPelanggan,
      isi: form.isi,
      rating: form.rating,
      foto: form.foto || null,
      statusTampil: form.statusTampil,
    };

    const url = editingTestimoni ? `/api/testimoni/${editingTestimoni.id}` : "/api/testimoni";
    const method = editingTestimoni ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setShowModal(false);
    fetchData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus testimoni ini?")) return;
    await fetch(`/api/testimoni/${id}`, { method: "DELETE" });
    fetchData();
  }

  async function toggleStatus(item: Testimoni) {
    const body = {
      namaPelanggan: item.namaPelanggan,
      isi: item.isi,
      rating: item.rating,
      foto: item.foto,
      statusTampil: !item.statusTampil,
    };
    await fetch(`/api/testimoni/${item.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    fetchData();
  }

  function renderStars(count: number) {
    return (
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} className={`h-4 w-4 ${i < count ? "fill-orange-400 text-orange-400" : "text-gray-300 dark:text-gray-600"}`} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Daftar Testimoni Pelanggan</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Testimoni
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
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Foto</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Rating</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Nama Pelanggan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Testimoni</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Memuat data...
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Belum ada testimoni
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, index) => (
                  <tr key={item.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                    </td>
                    <td className="px-4 py-3">
                      {item.foto ? (
                        <Image src={item.foto} alt={item.namaPelanggan} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-sm font-medium text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
                          {item.namaPelanggan.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">{renderStars(item.rating)}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{item.namaPelanggan}</td>
                    <td className="max-w-[250px] truncate px-4 py-3 text-gray-500 dark:text-gray-400">{item.isi}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStatus(item)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          item.statusTampil ? "bg-orange-600" : "bg-gray-300 dark:bg-gray-600"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-lg transition-transform ${
                            item.statusTampil ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                      <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                        {item.statusTampil ? "Tampil" : "Tidak Tampil"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(item)} className="rounded-lg p-1.5 text-orange-600 transition-colors hover:bg-orange-50 dark:hover:bg-orange-900/20">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="rounded-lg p-1.5 text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20">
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
                {editingTestimoni ? "Edit Testimoni" : "Tambah Testimoni Baru"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <ImageUploadField
                label="Foto Pelanggan"
                value={form.foto}
                onChange={(foto) => setForm({ ...form, foto })}
                previewAlt={form.namaPelanggan || "Preview pelanggan"}
              />
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nama Pelanggan</label>
                <input
                  type="text"
                  value={form.namaPelanggan}
                  onChange={(e) => setForm({ ...form, namaPelanggan: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Rating</label>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setForm({ ...form, rating: i + 1 })}
                    >
                      <Star className={`h-7 w-7 transition-colors ${i < form.rating ? "fill-orange-400 text-orange-400" : "text-gray-300 dark:text-gray-600"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Testimoni</label>
                <textarea
                  value={form.isi}
                  onChange={(e) => setForm({ ...form, isi: e.target.value })}
                  required
                  rows={4}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.statusTampil}
                  onChange={(e) => setForm({ ...form, statusTampil: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <label className="text-sm text-gray-700 dark:text-gray-300">Tampilkan di halaman publik</label>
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
                  {editingTestimoni ? "Simpan Perubahan" : "Tambah Testimoni"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
