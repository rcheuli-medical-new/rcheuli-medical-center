"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import type { PreviewDoctor } from "@/lib/clinic-preview";

const EAGER_CARDS = 4;

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function ScrollRow({
  children,
  className,
  resetKey,
  scrollable = false,
  arrowsOnMobile = true,
}: {
  children: ReactNode;
  className?: string;
  resetKey?: string;
  scrollable?: boolean;
  arrowsOnMobile?: boolean;
}) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(scrollable);

  useEffect(() => {
    if (!node) return;

    const update = () => {
      const max = node.scrollWidth - node.clientWidth;
      setCanLeft(node.scrollLeft > 4);
      if (max > 4) setCanRight(node.scrollLeft < max - 4);
    };

    update();
    const frame = requestAnimationFrame(update);
    node.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [node]);

  useEffect(() => {
    node?.scrollTo({ left: 0 });
  }, [resetKey, node]);

  function move(direction: number) {
    if (!node) return;
    const slide = node.querySelector<HTMLElement>("[data-slide]");
    const distance = slide ? slide.offsetWidth + 24 : node.clientWidth * 0.8;
    node.scrollBy({ left: direction * distance, behavior: "smooth" });
  }

  return (
    <div className="relative">
      {canLeft && (
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Previous"
          className={`absolute top-1/2 left-0 z-10 h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border-soft bg-surface text-foreground shadow-sm hover:border-brand-red hover:text-brand-red ${arrowsOnMobile ? "flex" : "hidden sm:flex"}`}
        >
          <Chevron direction="left" />
        </button>
      )}
      <div
        ref={setNode}
        className={`overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className ?? ""}`}
      >
        {children}
      </div>
      {canRight && (
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Next"
          className={`absolute top-1/2 right-0 z-10 h-10 w-10 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border-soft bg-surface text-foreground shadow-sm hover:border-brand-red hover:text-brand-red ${arrowsOnMobile ? "flex" : "hidden sm:flex"}`}
        >
          <Chevron direction="right" />
        </button>
      )}
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={direction === "left" ? "rotate-180" : undefined}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function DoctorSlide({
  doctor,
  eager,
}: {
  doctor: PreviewDoctor;
  eager: boolean;
}) {
  return (
    <div
      data-slide
      className="w-[calc((100%-0.75rem)/2)] shrink-0 snap-start [content-visibility:auto] [contain-intrinsic-size:auto_16rem] sm:w-[calc((100%-1.5rem)/2)] sm:[contain-intrinsic-size:auto_34rem] lg:w-[calc((100%-4.5rem)/4)]"
    >
      <DoctorCard
        doctor={doctor}
        bioLines={2}
        imageLoading={eager ? "eager" : "lazy"}
      />
    </div>
  );
}

export function DoctorsPreview({ doctors }: { doctors: PreviewDoctor[] }) {
  const { t, lang } = useLanguage();
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const specialties = useMemo(() => {
    const seen = new Map<string, { key: string; label: string; count: number }>();
    for (const doctor of doctors) {
      const labels = doctor.locales[lang].specialties;
      const keys = doctor.locales.en.specialties;
      labels.forEach((label, index) => {
        const trimmed = label.trim();
        if (!trimmed) return;
        const key = normalize(keys[index] || trimmed);
        const current = seen.get(key);
        if (current) current.count += 1;
        else seen.set(key, { key, label: trimmed, count: 1 });
      });
    }
    return Array.from(seen.values()).sort(
      (a, b) => b.count - a.count || a.label.localeCompare(b.label)
    );
  }, [doctors, lang]);

  const visibleDoctors = useMemo(() => {
    if (!activeKey) return doctors;
    return doctors.filter((doctor) =>
      doctor.locales.en.specialties.some(
        (specialty) => normalize(specialty) === activeKey
      )
    );
  }, [doctors, activeKey]);

  return (
    <section className="bg-surface-muted/60 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-bold text-foreground">
          {t.doctorsTitle}
        </h2>
        <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-brand-yellow" />
        <p className="mx-auto mt-4 max-w-xl text-center text-foreground/70">
          {t.doctorsPreviewSubtitle}
        </p>

        <ScrollRow className="mt-8" scrollable={specialties.length > 4}>
          <div className="flex w-max gap-2 px-1">
            <TagButton
              active={activeKey === null}
              onClick={() => setActiveKey(null)}
            >
              {t.doctorsViewAllButton}
            </TagButton>
            {specialties.map((specialty) => (
              <TagButton
                key={specialty.key}
                active={activeKey === specialty.key}
                onClick={() => setActiveKey(specialty.key)}
              >
                {specialty.label}
              </TagButton>
            ))}
          </div>
        </ScrollRow>
      </div>

      {visibleDoctors.length === 0 ? (
        <p className="mt-12 text-center text-foreground/50">
          {t.doctorsPreviewEmpty}
        </p>
      ) : (
        <div className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
          <ScrollRow
            className="snap-x snap-mandatory"
            resetKey={`${activeKey ?? "all"}-${lang}`}
            scrollable={visibleDoctors.length > 4}
            arrowsOnMobile={false}
          >
            <div className="flex gap-3 sm:gap-6">
              {visibleDoctors.map((doctor, index) => (
                <DoctorSlide
                  key={doctor.slug}
                  doctor={doctor}
                  eager={index < EAGER_CARDS}
                />
              ))}
            </div>
          </ScrollRow>
        </div>
      )}

      <div className="mt-10 flex justify-center">
        <Link
          href="/doctors"
          className="rounded-full bg-brand-yellow px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-yellow-dark"
        >
          {t.doctorsViewAllButton}
        </Link>
      </div>
    </section>
  );
}

function TagButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      data-slide
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
        active
          ? "border-brand-red bg-brand-red text-white"
          : "border-border-soft bg-surface text-foreground/70 hover:border-brand-red hover:text-brand-red"
      }`}
    >
      {children}
    </button>
  );
}
