"use client";

import { useEffect, useState } from "react";
import { Save, Settings } from "lucide-react";
import { SITE_SETTINGS_DEFAULTS } from "@/lib/site-settings";
import type { SiteSettings } from "@/lib/site-settings";

type FieldType = "input" | "textarea";

interface SettingField {
  key: keyof SiteSettings;
  label: string;
  type?: FieldType;
  placeholder?: string;
  rows?: number;
}

const GROUPS: Array<{
  title: string;
  description: string;
  fields: SettingField[];
}> = [
  {
    title: "Brand & Hero",
    description: "Konten utama yang muncul di bagian beranda landing page.",
    fields: [
      { key: "brandName", label: "Nama Brand", placeholder: "VibeCMS" },
      { key: "heroBadge", label: "Badge Hero", placeholder: "Kebab Premium #1" },
      { key: "heroTitle", label: "Judul Hero", placeholder: "VibeCMS:" },
      { key: "heroAccent", label: "Judul Highlight", placeholder: "F&B Edition" },
      {
        key: "heroDescription",
        label: "Deskripsi Hero",
        type: "textarea",
        rows: 3,
      },
    ],
  },
  {
    title: "Tentang Kami",
    description: "Teks profil bisnis yang tampil di section Tentang Kami.",
    fields: [
      { key: "aboutEyebrow", label: "Label Kecil", placeholder: "Cerita Kami" },
      { key: "aboutTitle", label: "Judul Section", placeholder: "Tentang Kami" },
      { key: "aboutText1", label: "Paragraf 1", type: "textarea", rows: 4 },
      { key: "aboutText2", label: "Paragraf 2", type: "textarea", rows: 3 },
    ],
  },
  {
    title: "Kontak & Lokasi",
    description: "Nomor WhatsApp, alamat, jam operasional, dan query peta.",
    fields: [
      {
        key: "whatsappNumber",
        label: "Nomor WhatsApp",
        placeholder: "6281234567890",
      },
      { key: "phoneLabel", label: "Nomor Tampil", placeholder: "0812-3456-7890" },
      { key: "address", label: "Alamat Outlet", type: "textarea", rows: 3 },
      {
        key: "operationalHours",
        label: "Jam Operasional",
        placeholder: "Setiap Hari: 10:00 - 22:00 WIB",
      },
      { key: "mapQuery", label: "Query Google Maps", placeholder: "Bekasi Timur" },
    ],
  },
  {
    title: "Sosial Media",
    description: "Link icon sosial media di footer landing page.",
    fields: [
      {
        key: "instagramUrl",
        label: "URL Instagram",
        placeholder: "https://instagram.com/username",
      },
      {
        key: "tiktokUrl",
        label: "URL TikTok",
        placeholder: "https://www.tiktok.com/@username",
      },
    ],
  },
];

export default function PengaturanLandingPage() {
  const [form, setForm] = useState<SiteSettings>(SITE_SETTINGS_DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const res = await fetch("/api/site-settings");
        if (!res.ok) throw new Error("Gagal memuat pengaturan landing");
        const data = await res.json();
        if (!cancelled) setForm({ ...SITE_SETTINGS_DEFAULTS, ...data });
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Terjadi kesalahan");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus("");
    setError("");

    try {
      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal menyimpan pengaturan landing");
      }

      const data = await res.json();
      setForm({ ...SITE_SETTINGS_DEFAULTS, ...data });
      setStatus("Pengaturan landing berhasil disimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  function updateField(key: keyof SiteSettings, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function renderField(field: SettingField) {
    const commonClass =
      "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white";

    return (
      <div key={field.key}>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {field.label}
        </label>
        {field.type === "textarea" ? (
          <textarea
            value={form[field.key]}
            onChange={(event) => updateField(field.key, event.target.value)}
            rows={field.rows ?? 3}
            placeholder={field.placeholder}
            className={commonClass}
          />
        ) : (
          <input
            type="text"
            value={form[field.key]}
            onChange={(event) => updateField(field.key, event.target.value)}
            placeholder={field.placeholder}
            className={commonClass}
          />
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
            <Settings className="h-6 w-6 text-orange-500" />
            Pengaturan Landing
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Sinkronkan teks, kontak, lokasi, dan sosial media landing page.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {status && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400">
          {status}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white py-12 text-center text-sm text-gray-500 shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
          Memuat pengaturan...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {GROUPS.map((group) => (
            <section
              key={group.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="mb-5">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {group.title}
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {group.description}
                </p>
              </div>
              <div className="space-y-4">{group.fields.map(renderField)}</div>
            </section>
          ))}
        </div>
      )}
    </form>
  );
}
