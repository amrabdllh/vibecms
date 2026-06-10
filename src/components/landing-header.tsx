"use client";

import { useEffect, useState } from "react";
import { Menu, MessageCircle, UtensilsCrossed, X } from "lucide-react";
import ThemeToggle from "@/components/theme-toggle";

const NAV_ITEMS = [
  ["Beranda", "#beranda"],
  ["Tentang Kami", "#tentang"],
  ["Menu", "#menu"],
  ["Galeri", "#galeri"],
  ["Testimoni", "#testimoni"],
  ["Lokasi", "#lokasi"],
  ["Hubungi Kami", "#hubungi"],
] as const;

function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

interface LandingHeaderProps {
  brandName: string;
  whatsappNumber: string;
}

export default function LandingHeader({
  brandName,
  whatsappNumber,
}: LandingHeaderProps) {
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<(typeof NAV_ITEMS)[number][1]>("#beranda");

  useEffect(() => {
    let ticking = false;

    function updateActiveSection() {
      const viewportAnchor = window.innerHeight * 0.34;
      let current: (typeof NAV_ITEMS)[number][1] = "#beranda";

      for (const [, href] of NAV_ITEMS) {
        const section = document.querySelector(href);
        if (section && section.getBoundingClientRect().top <= viewportAnchor) {
          current = href;
        }
      }

      setActiveHref((previous) => (previous === current ? previous : current));
      ticking = false;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActiveSection);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-5">
        <a
          href="#beranda"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2 text-lg font-black"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-500 dark:bg-orange-500/10">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <span>{brandName}</span>
        </a>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 dark:text-slate-300 lg:flex">
          {NAV_ITEMS.map(([label, href]) => (
            <a
              key={href}
              href={href}
              aria-current={activeHref === href ? "page" : undefined}
              onClick={() => setActiveHref(href)}
              className={`rounded-full px-3 py-2 transition ${
                activeHref === href
                  ? "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-200"
                  : "hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-white/10 dark:hover:text-orange-300"
              }`}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href={waLink(
              whatsappNumber,
              "Halo Vibe Kebab, saya ingin memesan kebab."
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/20 dark:bg-white dark:text-slate-950 dark:hover:bg-orange-400 sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" />
            Pesan via WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-orange-400/40 dark:hover:bg-orange-400/10 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-xl dark:border-white/10 dark:bg-slate-950 lg:hidden">
          <nav className="mx-auto grid max-w-6xl gap-2 text-sm font-bold text-slate-700 dark:text-slate-200 sm:grid-cols-2">
            {NAV_ITEMS.map(([label, href]) => (
              <a
                key={href}
                href={href}
                aria-current={activeHref === href ? "page" : undefined}
                onClick={() => {
                  setActiveHref(href);
                  setOpen(false);
                }}
                className={`rounded-lg px-3 py-3 transition ${
                  activeHref === href
                    ? "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-200"
                    : "hover:bg-orange-50 hover:text-orange-600 dark:hover:bg-orange-400/10 dark:hover:text-orange-300"
                }`}
              >
                {label}
              </a>
            ))}
            <a
              href={waLink(
                whatsappNumber,
                "Halo Vibe Kebab, saya ingin memesan kebab."
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-3 text-white transition hover:bg-orange-500 dark:bg-white dark:text-slate-950 dark:hover:bg-orange-400 sm:hidden"
            >
              <MessageCircle className="h-4 w-4" />
              Pesan via WhatsApp
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
