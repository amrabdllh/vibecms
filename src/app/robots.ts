import type { MetadataRoute } from "next";

function baseUrl() {
  return process.env.AUTH_URL || "http://localhost:3000";
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/akun",
        "/banner",
        "/galeri",
        "/laporan",
        "/menu",
        "/pengaturan-landing",
        "/pesan",
        "/profil",
        "/riwayat",
        "/stok",
        "/testimoni",
        "/transaksi",
      ],
    },
    sitemap: `${baseUrl()}/sitemap.xml`,
  };
}
