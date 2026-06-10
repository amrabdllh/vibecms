"use client";

import { useState } from "react";
import { MessageCircle, Send, Star } from "lucide-react";

function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

interface LandingFormsProps {
  whatsappNumber: string;
}

export default function LandingForms({ whatsappNumber }: LandingFormsProps) {
  const [contact, setContact] = useState({ nama: "", telepon: "", pesan: "" });
  const [testimonial, setTestimonial] = useState({
    namaPelanggan: "",
    isi: "",
    rating: 5,
  });
  const [contactStatus, setContactStatus] = useState("");
  const [testimonialStatus, setTestimonialStatus] = useState("");
  const [submittingContact, setSubmittingContact] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submitContact(event: React.FormEvent) {
    event.preventDefault();
    setSubmittingContact(true);
    setContactStatus("");

    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal mengirim pesan");
      }

      const message = [
        "Halo Vibe Kebab, saya ingin menghubungi admin.",
        `Nama: ${contact.nama}`,
        `Telepon: ${contact.telepon || "-"}`,
        `Pesan: ${contact.pesan}`,
      ].join("\n");
      window.open(
        waLink(whatsappNumber, message),
        "_blank",
        "noopener,noreferrer"
      );
      setContact({ nama: "", telepon: "", pesan: "" });
      setContactStatus("Pesan berhasil disimpan dan dibuka ke WhatsApp.");
    } catch (error) {
      setContactStatus(
        error instanceof Error ? error.message : "Gagal mengirim pesan"
      );
    } finally {
      setSubmittingContact(false);
    }
  }

  async function submitTestimonial(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setTestimonialStatus("");

    try {
      const res = await fetch("/api/public/testimoni", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testimonial),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal mengirim testimoni");
      }

      setTestimonial({ namaPelanggan: "", isi: "", rating: 5 });
      setTestimonialStatus("Testimoni berhasil dikirim. Terima kasih!");
    } catch (error) {
      setTestimonialStatus(
        error instanceof Error ? error.message : "Gagal mengirim testimoni"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="hubungi" className="scroll-mt-16 py-4 md:py-5">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-extrabold uppercase text-orange-500">
            Kontak & Review
          </p>
          <h2 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white md:text-4xl">
            Hubungi Kami
          </h2>
          <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-orange-500" />
        </div>

        <div className="grid min-h-[calc(100vh-17rem)] items-start gap-6 lg:grid-cols-2">
          <form
            onSubmit={submitContact}
            className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] md:p-8"
          >
            <h3 className="text-xl font-black text-slate-950 dark:text-white">
              Kirim Pesan
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Isi form ini, nanti pesan akan langsung dibuka ke WhatsApp admin.
            </p>

            <div className="mt-6 space-y-4">
              <input
                value={contact.nama}
                onChange={(event) => setContact({ ...contact, nama: event.target.value })}
                required
                placeholder="Nama"
                className="h-14 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:focus:ring-orange-400/10"
              />
              <input
                value={contact.telepon}
                onChange={(event) => setContact({ ...contact, telepon: event.target.value })}
                placeholder="Nomor WhatsApp"
                className="h-14 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:focus:ring-orange-400/10"
              />
              <textarea
                value={contact.pesan}
                onChange={(event) => setContact({ ...contact, pesan: event.target.value })}
                required
                rows={6}
                placeholder="Tulis pesan Anda"
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-4 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:focus:ring-orange-400/10"
              />
            </div>

            <button
              type="submit"
              disabled={submittingContact}
              className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/25 disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-orange-400"
            >
              <MessageCircle className="h-4 w-4" />
              {submittingContact ? "Mengirim..." : "Kirim via WhatsApp"}
            </button>
            {contactStatus && (
              <p className="mt-4 rounded-lg bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-700 dark:bg-orange-400/10 dark:text-orange-300">
                {contactStatus}
              </p>
            )}
          </form>

          <form
            onSubmit={submitTestimonial}
            className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] md:p-8"
          >
            <h3 className="text-xl font-black text-slate-950 dark:text-white">
              Tulis Testimoni
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Tamu bisa langsung memberi review untuk Vibe Kebab.
            </p>

            <div className="mt-6 space-y-4">
              <input
                value={testimonial.namaPelanggan}
                onChange={(event) =>
                  setTestimonial({ ...testimonial, namaPelanggan: event.target.value })
                }
                required
                placeholder="Nama pelanggan"
                className="h-14 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:focus:ring-orange-400/10"
              />
              <div>
                <p className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                  Rating
                </p>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() =>
                        setTestimonial({ ...testimonial, rating: index + 1 })
                      }
                      className="rounded-md p-1 transition hover:bg-orange-50 dark:hover:bg-orange-400/10"
                      aria-label={`Rating ${index + 1}`}
                    >
                      <Star
                        className={`h-7 w-7 ${
                          index < testimonial.rating
                            ? "fill-orange-400 text-orange-400"
                            : "fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={testimonial.isi}
                onChange={(event) => setTestimonial({ ...testimonial, isi: event.target.value })}
                required
                rows={6}
                placeholder="Tulis testimoni Anda"
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-4 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100 dark:border-white/10 dark:bg-slate-950 dark:text-white dark:focus:ring-orange-400/10"
              />
            </div>

            {testimonialStatus && (
              <p className="mt-4 rounded-lg bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-700 dark:bg-orange-400/10 dark:text-orange-300">
                {testimonialStatus}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/25 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Mengirim..." : "Kirim Testimoni"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
