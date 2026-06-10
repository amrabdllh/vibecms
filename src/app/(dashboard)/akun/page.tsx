"use client";

import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, X, Shield, User, Utensils, Activity } from "lucide-react";

interface Akun {
  id: string;
  username: string;
  namaLengkap: string | null;
  email: string | null;
  role: "Admin" | "Owner" | "Kasir";
  createdAt: string;
}

interface LoginActivity {
  id: string;
  userId: string | null;
  username: string | null;
  ipAddress: string | null;
  timestamp: string;
  status: "Success" | "Failed";
  user: {
    username: string;
    namaLengkap: string | null;
    role: string;
  } | null;
}

export default function AkunPage() {
  const [akuns, setAkuns] = useState<Akun[]>([]);
  const [loginActivities, setLoginActivities] = useState<LoginActivity[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAkun, setEditingAkun] = useState<Akun | null>(null);
  const [form, setForm] = useState({
    username: "",
    namaLengkap: "",
    email: "",
    password: "",
    role: "Kasir" as "Admin" | "Owner" | "Kasir",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      setError("");
      const [akunRes, activityRes] = await Promise.all([
        fetch("/api/akun"),
        fetch("/api/login-activity"),
      ]);
      if (!akunRes.ok || !activityRes.ok) throw new Error("Gagal memuat data");
      const [akunData, activityData] = await Promise.all([
        akunRes.json(),
        activityRes.json(),
      ]);
      setAkuns(akunData);
      setLoginActivities(activityData);
    } catch {
      setError("Terjadi kesalahan saat memuat data akun.");
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setEditingAkun(null);
    setForm({
      username: "",
      namaLengkap: "",
      email: "",
      password: "",
      role: "Kasir",
    });
    setShowModal(true);
  }

  function openEdit(akun: Akun) {
    setEditingAkun(akun);
    setForm({
      username: akun.username,
      namaLengkap: akun.namaLengkap ?? "",
      email: akun.email ?? "",
      password: "",
      role: akun.role,
    });
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body: Record<string, unknown> = {
      username: form.username,
      namaLengkap: form.namaLengkap,
      email: form.email,
      role: form.role,
    };
    if (form.password) body.password = form.password;

    const url = editingAkun ? `/api/akun/${editingAkun.id}` : "/api/akun";
    const method = editingAkun ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setShowModal(false);
    fetchData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus akun ini?")) return;
    await fetch(`/api/akun/${id}`, { method: "DELETE" });
    fetchData();
  }

  function getRoleBadge(role: string) {
    const styles: Record<string, string> = {
      Admin: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
      Kasir: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      Owner: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    };
    return styles[role] ?? "bg-gray-100 text-gray-700";
  }

  function getRoleIcon(role: string) {
    switch (role) {
      case "Admin":
        return <Shield className="h-4 w-4" />;
      case "Owner":
        return <Utensils className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  }

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  const formatDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Kelola Akun User</h1>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Tambah User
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
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Username / Nama Lengkap</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Role</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Tanggal Dibuat</th>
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
              ) : akuns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Belum ada akun user
                  </td>
                </tr>
              ) : (
                akuns.map((akun, index) => (
                  <tr key={akun.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{index + 1}</td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{akun.username}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{akun.namaLengkap ?? "-"}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{akun.email ?? "-"}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${getRoleBadge(akun.role)}`}
                      >
                        {getRoleIcon(akun.role)}
                        {akun.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatDate(akun.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        Aktif
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(akun)}
                          className="rounded-lg p-1.5 text-orange-600 transition-colors hover:bg-orange-50 dark:hover:bg-orange-900/20"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(akun.id)}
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
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-2 border-b border-gray-200 px-5 py-4 dark:border-gray-700">
          <Activity className="h-5 w-5 text-orange-500" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Aktivitas Login Terbaru</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Waktu</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Username</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Role</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">IP Address</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                    Memuat aktivitas login...
                  </td>
                </tr>
              ) : loginActivities.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                    Belum ada aktivitas login
                  </td>
                </tr>
              ) : (
                loginActivities.map((activity) => (
                  <tr key={activity.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {formatDateTime(activity.timestamp)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {activity.user?.username ?? activity.username ?? "-"}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {activity.user?.namaLengkap ?? "-"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {activity.user?.role ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                      {activity.ipAddress ?? "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                          activity.status === "Success"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        }`}
                      >
                        {activity.status === "Success" ? "Berhasil" : "Gagal"}
                      </span>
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
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editingAkun ? "Edit User" : "Tambah User Baru"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Username</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nama Lengkap</label>
                <input
                  type="text"
                  value={form.namaLengkap}
                  onChange={(e) => setForm({ ...form, namaLengkap: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Password {editingAkun && <span className="text-gray-400">(kosongkan jika tidak diubah)</span>}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editingAkun}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as "Admin" | "Owner" | "Kasir" })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                >
                  <option value="Admin">Admin</option>
                  <option value="Kasir">Kasir</option>
                  <option value="Owner">Owner</option>
                </select>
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
                  {editingAkun ? "Simpan Perubahan" : "Tambah User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
