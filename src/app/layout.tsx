import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = new URL(process.env.AUTH_URL || "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: siteUrl,
  applicationName: "VibeCMS F&B Edition",
  title: {
    default: "VibeCMS F&B Edition | CMS dan Landing Page F&B",
    template: "%s | VibeCMS F&B Edition",
  },
  description:
    "VibeCMS F&B Edition adalah landing page dan CMS terintegrasi untuk bisnis makanan dan minuman, lengkap dengan menu, galeri, testimoni, transaksi, stok, dan laporan.",
  keywords: [
    "VibeCMS",
    "CMS F&B",
    "landing page makanan",
    "CMS restoran",
    "aplikasi kasir sederhana",
    "pencatatan keuangan UMKM",
  ],
  authors: [{ name: "Vibe Coding" }],
  creator: "Vibe Coding",
  publisher: "Vibe Coding",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "VibeCMS F&B Edition",
    description:
      "Landing page modern dan CMS terintegrasi untuk promosi, transaksi, stok, dan laporan bisnis F&B.",
    url: "/",
    siteName: "VibeCMS F&B Edition",
    locale: "id_ID",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
