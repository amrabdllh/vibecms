"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Bell, Inbox, LogOut, Search } from "lucide-react";
import ThemeToggle from "@/components/theme-toggle";

interface HeaderProps {
  userName: string;
  userRole: string;
}

const ROLE_STYLES: Record<string, string> = {
  Admin: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  Owner:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  Kasir: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
};

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  href: string;
  tone: "orange" | "red";
}

interface NotificationPayload {
  unreadCount: number;
  items: NotificationItem[];
}

export default function Header({ userName, userRole }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [notifications, setNotifications] = useState<NotificationPayload>({
    unreadCount: 0,
    items: [],
  });
  const notificationRef = useRef<HTMLDivElement>(null);

  async function fetchNotifications() {
    try {
      setLoadingNotifications(true);
      const res = await fetch("/api/notifications");
      if (!res.ok) throw new Error("Gagal memuat notifikasi");
      const data = await res.json();
      setNotifications({
        unreadCount: Number(data.unreadCount ?? 0),
        items: Array.isArray(data.items) ? data.items : [],
      });
    } catch {
      setNotifications({ unreadCount: 0, items: [] });
    } finally {
      setLoadingNotifications(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadNotifications() {
      try {
        const res = await fetch("/api/notifications");
        if (!res.ok) throw new Error("Gagal memuat notifikasi");
        const data = await res.json();
        if (!cancelled) {
          setNotifications({
            unreadCount: Number(data.unreadCount ?? 0),
            items: Array.isArray(data.items) ? data.items : [],
          });
        }
      } catch {
        if (!cancelled) setNotifications({ unreadCount: 0, items: [] });
      } finally {
        if (!cancelled) setLoadingNotifications(false);
      }
    }

    void loadNotifications();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function toggleNotifications() {
    setOpen((value) => !value);
    void fetchNotifications();
  }

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-gray-200 bg-white px-6 transition-colors dark:border-gray-800 dark:bg-gray-900">
      <div className="hidden flex-1 max-w-md sm:block">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Cari menu, transaksi, laporan..."
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm text-gray-700 outline-none placeholder:text-gray-400 transition-colors focus:border-orange-500 focus:bg-white focus:ring-1 focus:ring-orange-500 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:bg-gray-900"
          />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-3">
        <p className="hidden text-sm text-gray-600 dark:text-gray-300 md:block">
          Selamat datang,{" "}
          <span className="font-semibold text-gray-900 dark:text-white">
            {userName}
          </span>
        </p>

        <span
          className={`hidden rounded-full px-2.5 py-1 text-xs font-medium sm:inline-block ${
            ROLE_STYLES[userRole] ??
            "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
          }`}
        >
          {userRole}
        </span>

        <ThemeToggle />

        <div ref={notificationRef} className="relative">
          <button
            type="button"
            onClick={toggleNotifications}
            aria-expanded={open}
            aria-label="Buka notifikasi"
            className="relative rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
          >
            <Bell size={20} />
            {notifications.unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[10px] font-bold text-white shadow-sm">
                {notifications.unreadCount > 99 ? "99+" : notifications.unreadCount}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900">
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-800">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Notifikasi
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Update dari pesan masuk dan stok
                  </p>
                </div>
                <span className="rounded-full bg-orange-100 px-2 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                  {notifications.unreadCount}
                </span>
              </div>

              <div className="max-h-80 overflow-y-auto py-2">
                {loadingNotifications ? (
                  <p className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                    Memuat notifikasi...
                  </p>
                ) : notifications.items.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Inbox className="mx-auto h-8 w-8 text-gray-300 dark:text-gray-600" />
                    <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                      Belum ada notifikasi
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Pesan baru dan stok rendah akan muncul di sini.
                    </p>
                  </div>
                ) : (
                  notifications.items.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex gap-3 px-4 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          item.tone === "red"
                            ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-300"
                            : "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300"
                        }`}
                      >
                        {item.tone === "red" ? (
                          <AlertTriangle className="h-4 w-4" />
                        ) : (
                          <Bell className="h-4 w-4" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                          {item.title}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-gray-500 dark:text-gray-400">
                          {item.description}
                        </span>
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-gray-700 dark:text-gray-300 dark:hover:border-red-900/60 dark:hover:bg-red-900/20 dark:hover:text-red-300"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
}
