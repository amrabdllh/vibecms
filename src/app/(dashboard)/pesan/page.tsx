"use client";

import { useEffect, useState } from "react";
import { CheckCircle, Clock, Mail, Trash2 } from "lucide-react";

interface ContactMessage {
  id: string;
  nama: string;
  telepon: string | null;
  pesan: string;
  status: "Baru" | "Dibaca" | "Selesai";
  createdAt: string;
}

const STATUS_STYLES: Record<ContactMessage["status"], string> = {
  Baru: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300",
  Dibaca: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  Selesai: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
};

export default function PesanPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetchMessages();
  }, []);

  async function fetchMessages() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("/api/contact-messages");
      if (!res.ok) throw new Error("Gagal memuat pesan masuk");
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: string, status: ContactMessage["status"]) {
    await fetch(`/api/contact-messages/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchMessages();
  }

  async function deleteMessage(id: string) {
    if (!confirm("Yakin ingin menghapus pesan ini?")) return;
    await fetch(`/api/contact-messages/${id}`, { method: "DELETE" });
    fetchMessages();
  }

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Pesan Masuk
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Pesan dari form Hubungi Kami di landing page.
        </p>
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
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Pengirim</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Pesan</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Waktu</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Status</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500 dark:text-gray-400">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Memuat pesan...
                  </td>
                </tr>
              ) : messages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                    Belum ada pesan masuk
                  </td>
                </tr>
              ) : (
                messages.map((message) => (
                  <tr key={message.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900 dark:text-white">{message.nama}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{message.telepon ?? "-"}</div>
                    </td>
                    <td className="max-w-md px-4 py-3 text-gray-600 dark:text-gray-300">
                      <div className="line-clamp-3">{message.pesan}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{formatDate(message.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${STATUS_STYLES[message.status]}`}>
                        {message.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateStatus(message.id, "Dibaca")}
                          title="Tandai dibaca"
                          className="rounded-lg p-1.5 text-blue-600 transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                        >
                          <Mail className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => updateStatus(message.id, "Selesai")}
                          title="Tandai selesai"
                          className="rounded-lg p-1.5 text-green-600 transition-colors hover:bg-green-50 dark:hover:bg-green-900/20"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => updateStatus(message.id, "Baru")}
                          title="Tandai baru"
                          className="rounded-lg p-1.5 text-orange-600 transition-colors hover:bg-orange-50 dark:hover:bg-orange-900/20"
                        >
                          <Clock className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteMessage(message.id)}
                          title="Hapus"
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
    </div>
  );
}
