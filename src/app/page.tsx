import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings-server";
import LandingForms from "@/components/landing-forms";
import LandingHeader from "@/components/landing-header";
import LandingSlider from "@/components/landing-slider";
import {
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  UtensilsCrossed,
} from "lucide-react";

export const dynamic = "force-dynamic";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1645115512423-5e2fda2d8150?w=1200",
  "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=1200",
  "https://images.unsplash.com/photo-1603063872558-0e118b91d352?w=1200",
  "https://images.unsplash.com/photo-1598306442928-2d50f5feaf3e?w=1200",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=1200",
  "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=1200",
];

const AVATAR_IMAGES = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200",
];

function formatRupiah(num: number): string {
  return "Rp " + num.toLocaleString("id-ID");
}

function normalizeWhatsAppNumber(value: string): string {
  return value.replace(/\D/g, "") || "6281234567890";
}

function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

function fallbackImage(index: number): string {
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
}

function avatarImage(index: number): string {
  return AVATAR_IMAGES[index % AVATAR_IMAGES.length];
}

function SectionTitle({
  children,
  eyebrow,
}: {
  children: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-8 text-center md:mb-10">
      {eyebrow && (
        <p className="mb-3 text-xs font-extrabold uppercase text-orange-500">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white md:text-4xl">
        {children}
      </h2>
      <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-orange-500" />
    </div>
  );
}

export default async function HomePage() {
  const [menus, galeri, testimonis, banners, settings] = await Promise.all([
    prisma.menu.findMany({
      where: { statusAktif: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.galeri.findMany({
      where: { tipe: "foto" },
      orderBy: { createdAt: "desc" },
    }),
    prisma.testimoni.findMany({
      where: { statusTampil: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.bannerPromo.findMany({
      where: { aktif: true },
      orderBy: { tanggalMulai: "desc" },
      take: 1,
    }),
    getSiteSettings(),
  ]);

  const banner = banners[0];
  const whatsappNumber = normalizeWhatsAppNumber(settings.whatsappNumber);
  const heroImage = banner?.gambar ?? menus[0]?.gambarUtama ?? fallbackImage(0);
  const aboutImage = menus[1]?.gambarUtama ?? fallbackImage(1);
  const galleryItems =
    galeri.length >= 6
      ? galeri
      : [
          ...galeri,
          ...Array.from({ length: 6 - galeri.length }, (_, index) => ({
            id: `fallback-gallery-${index}`,
            urlGambar: fallbackImage(index + 2),
            keterangan: "Vibe Kebab",
          })),
        ];

  return (
    <main
      id="beranda"
      className="min-h-screen overflow-hidden bg-white pt-16 text-slate-950 transition-colors duration-300 dark:bg-slate-950 dark:text-white"
    >
      <LandingHeader
        brandName={settings.brandName}
        whatsappNumber={whatsappNumber}
      />

      <section className="relative">
        <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-14 px-5 py-12 md:grid-cols-[0.95fr_1.05fr] md:py-16 lg:gap-20">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-xs font-extrabold text-orange-600 dark:border-orange-400/20 dark:bg-orange-400/10 dark:text-orange-300">
              <Star className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
              {settings.heroBadge}
            </div>
            <h1 className="max-w-xl text-5xl font-black leading-[0.98] tracking-tight text-slate-950 dark:text-white md:text-7xl lg:text-8xl">
              {settings.heroTitle}{" "}
              <span className="text-orange-500">{settings.heroAccent}</span>
            </h1>
            <p className="mt-7 max-w-md text-lg leading-8 text-slate-600 dark:text-slate-300">
              {settings.heroDescription}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href={waLink(
                  whatsappNumber,
                  "Halo Vibe Kebab, saya ingin memesan kebab."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/25 dark:bg-white dark:text-slate-950 dark:hover:bg-orange-400"
              >
                <MessageCircle className="h-4 w-4" />
                Pesan via WhatsApp
              </a>
              <a
                href="#menu"
                className="inline-flex h-12 items-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-orange-400/40 dark:hover:bg-orange-400/10"
              >
                Lihat Menu Lengkap
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[1.08/1] min-h-[360px] overflow-hidden rounded-2xl border border-white/70 bg-slate-100 shadow-[0_30px_80px_rgba(15,23,42,0.16)] dark:border-white/10 dark:bg-white/5 dark:shadow-black/40 md:min-h-[520px]">
              <Image
                src={heroImage}
                alt={banner?.judul ?? menus[0]?.namaMenu ?? "Vibe Kebab"}
                fill
                priority
                sizes="(min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw"
                className="object-cover transition duration-700 hover:scale-105"
              />
            </div>
            <div className="absolute -bottom-5 left-5 right-5 rounded-xl border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur dark:border-white/10 dark:bg-slate-900/90">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-black text-slate-950 dark:text-white">
                    {banner?.judul ?? "Promo Hari Ini"}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                    {banner?.deskripsi ?? "Kebab hangat, saus melimpah, siap dipesan."}
                  </p>
                </div>
                <span className="rounded-full bg-orange-500 px-3 py-1 text-xs font-black text-white">
                  Fresh
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="tentang" className="scroll-mt-16 bg-slate-50 py-12 transition-colors dark:bg-white/[0.03] md:py-16">
        <div className="mx-auto grid min-h-[calc(100vh-10rem)] max-w-6xl items-center gap-12 px-5 md:grid-cols-[1fr_1fr]">
          <div className="relative aspect-[1.58/1] overflow-hidden rounded-2xl bg-slate-100 shadow-sm dark:bg-white/5">
            <Image
              src={aboutImage}
              alt="Tentang Vibe Kebab"
              fill
              sizes="(min-width: 768px) 540px, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="mb-3 text-xs font-extrabold uppercase text-orange-500">{settings.aboutEyebrow}</p>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white md:text-4xl">
              {settings.aboutTitle}
            </h2>
            <div className="mt-4 h-1 w-14 rounded-full bg-orange-500" />
            <p className="mt-7 text-base leading-8 text-slate-600 dark:text-slate-300">
              {settings.aboutText1}
            </p>
            <p className="mt-6 text-base leading-8 text-slate-600 dark:text-slate-300">
              {settings.aboutText2}
            </p>
          </div>
        </div>
      </section>

      <section id="menu" className="scroll-mt-16 py-12 md:py-16">
        <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-6xl flex-col justify-center px-5">
          <SectionTitle eyebrow="Best Seller">Menu Andalan Kami</SectionTitle>

          {menus.length === 0 ? (
            <p className="py-12 text-center text-slate-500 dark:text-slate-400">
              Menu belum tersedia.
            </p>
          ) : (
            <LandingSlider ariaLabel="Slider menu andalan Vibe Kebab">
              {menus.map((menu, index) => (
                <article
                  key={menu.id}
                  className="group flex h-[430px] w-[82vw] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70 dark:border-white/10 dark:bg-white/[0.04] dark:hover:shadow-black/30 sm:w-[270px] lg:w-[280px]"
                >
                  <div className="relative aspect-[1.25/1] overflow-hidden bg-slate-100 dark:bg-white/5">
                    <Image
                      src={menu.gambarUtama ?? fallbackImage(index)}
                      alt={menu.namaMenu}
                      fill
                      sizes="(min-width: 1024px) 260px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="min-h-14 text-lg font-black text-slate-950 dark:text-white">
                      {menu.namaMenu}
                    </h3>
                    <p className="mt-1 text-sm font-black text-orange-500">
                      {formatRupiah(menu.harga)}
                    </p>
                    <p className="mt-4 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {menu.deskripsi ?? "Kebab premium dengan isian melimpah dan saus spesial."}
                    </p>
                    <a
                      href={waLink(
                        whatsappNumber,
                        `Halo, saya ingin memesan ${menu.namaMenu} (${formatRupiah(menu.harga)})`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-bold text-slate-950 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 dark:border-white/10 dark:text-white dark:hover:border-orange-400/40 dark:hover:bg-orange-400/10 dark:hover:text-orange-300"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Pesan WA
                    </a>
                  </div>
                </article>
              ))}
            </LandingSlider>
          )}
        </div>
      </section>

      <section id="galeri" className="scroll-mt-16 bg-slate-50 py-12 transition-colors dark:bg-white/[0.03] md:py-16">
        <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-6xl flex-col justify-center px-5">
          <SectionTitle eyebrow="Visual">Galeri Vibe Kebab</SectionTitle>

          <LandingSlider ariaLabel="Slider galeri Vibe Kebab">
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="group relative h-72 w-[82vw] shrink-0 snap-start overflow-hidden rounded-2xl bg-slate-200 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70 dark:bg-white/5 dark:hover:shadow-black/30 sm:w-[390px] lg:w-[430px]"
              >
                <Image
                  src={item.urlGambar}
                  alt={item.keterangan ?? "Galeri Vibe Kebab"}
                  fill
                  sizes="(min-width: 1024px) 430px, (min-width: 640px) 390px, 82vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5 opacity-0 transition group-hover:opacity-100">
                  <p className="line-clamp-1 text-sm font-bold text-white">
                    {item.keterangan ?? "Vibe Kebab"}
                  </p>
                </div>
              </div>
            ))}
          </LandingSlider>
        </div>
      </section>

      <section id="testimoni" className="scroll-mt-16 py-12 md:py-16">
        <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-6xl flex-col justify-center px-5">
          <SectionTitle eyebrow="Review">Apa Kata Pelanggan Kami</SectionTitle>

          {testimonis.length === 0 ? (
            <p className="py-12 text-center text-slate-500 dark:text-slate-400">
              Belum ada testimoni.
            </p>
          ) : (
            <LandingSlider ariaLabel="Slider testimoni pelanggan">
              {testimonis.map((item, index) => (
                <article
                  key={item.id}
                  className="min-h-64 w-[82vw] shrink-0 snap-start rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/70 dark:border-white/10 dark:bg-white/[0.04] dark:hover:shadow-black/30 sm:w-[340px] lg:w-[370px]"
                >
                  <div className="flex items-center gap-3">
                    <Image
                      src={item.foto ?? avatarImage(index)}
                      alt={item.namaPelanggan}
                      width={46}
                      height={46}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-black text-slate-950 dark:text-white">
                        {item.namaPelanggan}
                      </p>
                      <div className="mt-1 flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${
                              star < item.rating
                                ? "fill-orange-400 text-orange-400"
                                : "fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="mt-5 line-clamp-6 text-sm italic leading-7 text-slate-600 dark:text-slate-300">
                    &ldquo;{item.isi}&rdquo;
                  </p>
                </article>
              ))}
            </LandingSlider>
          )}
        </div>
      </section>

      <section id="lokasi" className="scroll-mt-24 bg-slate-50 py-20 transition-colors dark:bg-white/[0.03] md:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-[1fr_1fr]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
            <iframe
              title={`Peta ${settings.mapQuery || settings.address}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(
                settings.mapQuery || settings.address
              )}&output=embed`}
              className="h-[330px] w-full grayscale transition hover:grayscale-0 dark:opacity-90"
              loading="lazy"
            />
          </div>

          <div>
            <p className="mb-3 text-xs font-extrabold uppercase text-orange-500">Lokasi</p>
            <h2 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white md:text-4xl">
              Temukan Kami
            </h2>
            <div className="mt-4 h-1 w-14 rounded-full bg-orange-500" />

            <div className="mt-8 space-y-7">
              {[
                {
                  icon: MapPin,
                  title: "Alamat Outlet",
                  text: settings.address,
                },
                {
                  icon: Phone,
                  title: "Telepon / WhatsApp",
                  text: settings.phoneLabel,
                },
                {
                  icon: Clock,
                  title: "Jam Operasional",
                  text: settings.operationalHours,
                },
              ].map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500 dark:bg-orange-400/10 dark:text-orange-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-black text-slate-950 dark:text-white">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <a
              href={waLink(
                whatsappNumber,
                "Halo Vibe Kebab, saya ingin bertanya."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-9 inline-flex h-12 items-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/25 dark:bg-white dark:text-slate-950 dark:hover:bg-orange-400"
            >
              <MessageCircle className="h-4 w-4" />
              Pesan via WhatsApp
            </a>
          </div>
        </div>
      </section>

      <LandingForms whatsappNumber={whatsappNumber} />

      <footer className="border-t border-slate-100 bg-white py-8 transition-colors dark:border-white/10 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-5 text-sm text-slate-500 dark:text-slate-400 md:flex-row">
          <a href="#beranda" className="flex items-center gap-2 font-black text-slate-950 dark:text-white">
            <UtensilsCrossed className="h-5 w-5 text-orange-500" />
            {settings.brandName}
          </a>
          <p>&copy; 2026 {settings.brandName}. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <a
              href={settings.instagramUrl || "#"}
              target={settings.instagramUrl ? "_blank" : undefined}
              rel={settings.instagramUrl ? "noopener noreferrer" : undefined}
              aria-label="Instagram"
              className="transition hover:text-orange-500"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href={settings.tiktokUrl || "#"}
              target={settings.tiktokUrl ? "_blank" : undefined}
              rel={settings.tiktokUrl ? "noopener noreferrer" : undefined}
              aria-label="TikTok"
              className="transition hover:text-orange-500"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M15.7 3c.35 2.3 1.66 3.77 3.96 3.92v3.2a7.4 7.4 0 0 1-3.9-1.13v5.68c0 3.03-2.08 5.33-5.09 5.33-2.7 0-4.67-1.75-4.67-4.3 0-2.72 2.13-4.55 5.26-4.55.25 0 .5.02.75.05v3.23a4.11 4.11 0 0 0-.83-.09c-1.16 0-1.86.52-1.86 1.31 0 .74.58 1.22 1.45 1.22 1.1 0 1.77-.65 1.77-2.05V3h3.16Z" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
