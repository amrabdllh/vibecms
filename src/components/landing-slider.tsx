"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface LandingSliderProps {
  children: React.ReactNode;
  ariaLabel: string;
}

export default function LandingSlider({ children, ariaLabel }: LandingSliderProps) {
  const sliderRef = useRef<HTMLDivElement>(null);

  function scroll(direction: "left" | "right") {
    const slider = sliderRef.current;
    if (!slider) return;

    const amount = Math.min(slider.clientWidth * 0.86, 520);
    const maxScrollLeft = slider.scrollWidth - slider.clientWidth;
    const atStart = slider.scrollLeft <= 4;
    const atEnd = slider.scrollLeft >= maxScrollLeft - 4;

    if (direction === "right" && atEnd) {
      slider.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }

    if (direction === "left" && atStart) {
      slider.scrollTo({ left: maxScrollLeft, behavior: "smooth" });
      return;
    }

    slider.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  }

  return (
    <div className="relative">
      <div
        ref={sliderRef}
        aria-label={ariaLabel}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-12 pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      <button
        type="button"
        onClick={() => scroll("left")}
        aria-label="Geser ke kiri"
        className="absolute left-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-lg shadow-slate-200/70 backdrop-blur transition hover:-translate-y-[54%] hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-300 dark:shadow-black/30 dark:hover:border-orange-400/40 dark:hover:bg-orange-400/10 dark:hover:text-orange-300"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => scroll("right")}
        aria-label="Geser ke kanan"
        className="absolute right-0 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-lg shadow-slate-200/70 backdrop-blur transition hover:-translate-y-[54%] hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-300 dark:shadow-black/30 dark:hover:border-orange-400/40 dark:hover:bg-orange-400/10 dark:hover:text-orange-300"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
