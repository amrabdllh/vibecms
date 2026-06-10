"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  ShoppingCart,
  UtensilsCrossed,
  Package,
  Images,
  Mail,
  Megaphone,
  MessageSquare,
  Settings,
  FileText,
  Users,
  X,
  Menu,
} from "lucide-react";
import type { AppRole } from "@/lib/permissions";

const MAIN_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["Admin", "Owner", "Kasir"] },
];

const TRANSAKSI_NAV = [
  { label: "Transaksi", href: "/transaksi", icon: ShoppingCart, roles: ["Admin", "Owner", "Kasir"] },
  { label: "Riwayat", href: "/riwayat", icon: FileText, roles: ["Admin", "Owner", "Kasir"] },
  { label: "Menu", href: "/menu", icon: UtensilsCrossed, roles: ["Admin", "Owner"] },
  { label: "Stok", href: "/stok", icon: Package, roles: ["Admin", "Owner", "Kasir"] },
];

const LAINNYA_NAV = [
  { label: "Galeri", href: "/galeri", icon: Images, roles: ["Admin", "Owner"] },
  { label: "Banner", href: "/banner", icon: Megaphone, roles: ["Admin", "Owner"] },
  { label: "Testimoni", href: "/testimoni", icon: MessageSquare, roles: ["Admin", "Owner"] },
  { label: "Pesan Masuk", href: "/pesan", icon: Mail, roles: ["Admin", "Owner"] },
  { label: "Pengaturan Landing", href: "/pengaturan-landing", icon: Settings, roles: ["Admin", "Owner"] },
  { label: "Laporan", href: "/laporan", icon: FileText, roles: ["Admin", "Owner"] },
  { label: "Kelola Akun", href: "/akun", icon: Users, roles: ["Admin"] },
  { label: "Profil", href: "/profil", icon: Users, roles: ["Admin", "Owner", "Kasir"] },
];

interface SidebarProps {
  userRole: string;
}

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: string[];
};

export default function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => pathname.startsWith(href);

  const renderNavItem = (item: NavItem) => {
    const active = isActive(item.href);
    const Icon = item.icon;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          active
            ? "bg-orange-50 text-orange-600 dark:bg-orange-900/25 dark:text-orange-300"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
        }`}
      >
        <Icon
          size={20}
          className={
            active
              ? "text-orange-500 dark:text-orange-300"
              : "text-gray-400 dark:text-gray-500"
          }
        />
        <span className="flex-1">{item.label}</span>
        {item.roles.length === 1 && item.roles[0] === "Admin" && (
          <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-medium text-gray-500">
            Admin only
          </span>
        )}
      </Link>
    );
  };

  const renderSectionHeader = (title: string) => (
    <p className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
      {title}
    </p>
  );

  const filterByRole = (item: NavItem) =>
    item.roles.includes(userRole as AppRole);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <span className="text-xl font-bold text-orange-500">VibeCMS</span>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-6">
        {MAIN_NAV.filter(filterByRole).map(renderNavItem)}
        {renderSectionHeader("Transaksi")}
        {TRANSAKSI_NAV.filter(filterByRole).map(renderNavItem)}
        {renderSectionHeader("Lainnya")}
        {LAINNYA_NAV.filter(filterByRole).map(renderNavItem)}
      </nav>

      <div className="border-t border-gray-200 p-4 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-semibold text-orange-600">
            {userRole?.charAt(0) ?? "U"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
              {userRole}
            </p>
            <p className="truncate text-xs text-gray-500 dark:text-gray-400">Aktif</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-30 rounded-lg bg-white p-2 shadow-md dark:bg-gray-900 lg:hidden"
      >
        <Menu size={20} className="text-gray-600 dark:text-gray-200" />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r border-gray-200 bg-white transition-transform duration-200 dark:border-gray-800 dark:bg-gray-900 lg:static lg:z-auto lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
