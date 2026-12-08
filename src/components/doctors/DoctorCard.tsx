"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LANGUAGE_NAMES } from "@/lib/i18n/translations";
import { BookButton } from "@/components/doctors/BookButton";
import {
  cleanAbout,
  DOCTOR_PLACEHOLDER,
  type PreviewDoctor,
} from "@/lib/clinic-preview";

export function DoctorCard({
  doctor,
  bioLines = 3,
  imageLoading = "lazy",
}: {
  doctor: PreviewDoctor;
  bioLines?: 2 | 3;
  imageLoading?: "lazy" | "eager";
}) {
  const { t, lang } = useLanguage();
  const copy = doctor.locales[lang];
  const name = copy.name || doctor.locales.en.name;
  const bio = cleanAbout(copy.about);
  const specialties = copy.specialties.filter(Boolean);
  const bioClamp =
    bioLines === 2
      ? "line-clamp-2 sm:min-h-[2.85rem]"
      : "line-clamp-2 sm:line-clamp-3 sm:min-h-[4.3rem]";
  const photo = doctor.photoUrl || DOCTOR_PLACEHOLDER;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-sm">
      <Link href={`/doctors/${doctor.slug}`} className="flex flex-1 flex-col">
        <div className="flex items-center gap-2.5 px-3 pt-3 sm:hidden">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full bg-[#f3efe8]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt=""
              loading={imageLoading}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[center_18%]"
            />
          </div>
          <h3 className="line-clamp-3 min-w-0 flex-1 text-sm font-[700] leading-tight text-foreground">
            {name}
          </h3>
        </div>

        <div className="relative hidden aspect-[4/5] w-full shrink-0 overflow-hidden bg-surface-muted sm:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo}
            alt={name}
            loading={imageLoading}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
          />
        </div>

        <div className="flex flex-col items-start gap-2 px-3 pt-2.5 sm:gap-3 sm:p-5">
          {specialties.length > 0 && (
            <div className="flex max-h-10 flex-wrap content-start gap-1 overflow-hidden sm:h-14 sm:max-h-none sm:gap-1.5">
              {specialties.map((specialty) => (
                <span
                  key={specialty}
                  className="rounded-full bg-brand-yellow/15 px-2 py-0.5 text-[11px] font-medium text-brand-yellow-dark sm:px-2.5 sm:py-1 sm:text-xs"
                >
                  {specialty}
                </span>
              ))}
            </div>
          )}

          <h3 className="hidden min-h-[2.8rem] line-clamp-2 text-lg font-[700] leading-tight text-foreground sm:block">
            {name}
          </h3>

          {bio && (
            <p
              className={`${bioClamp} text-xs leading-snug text-foreground/65 sm:text-sm sm:leading-relaxed`}
            >
              {bio}
            </p>
          )}

          <p className="hidden h-5 text-sm font-semibold text-brand-yellow-dark sm:block">
            {doctor.priceAmount != null ? `${doctor.priceAmount} GEL` : "\u00a0"}
          </p>

          {doctor.languages.length > 0 && (
            <div className="hidden w-full items-center gap-1.5 overflow-x-auto border-t border-border-soft pt-3 text-xs text-foreground/60 [scrollbar-width:none] sm:flex [&::-webkit-scrollbar]:hidden">
              <span className="shrink-0 font-medium">{t.doctorsLanguagesLabel}</span>
              {doctor.languages.map((code) => (
                <span
                  key={code}
                  className="shrink-0 rounded-full border border-border-soft px-2 py-0.5 text-foreground/70"
                >
                  {LANGUAGE_NAMES[code]?.[lang] ?? code}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>

      <div className="mt-auto px-3 pt-2 pb-3 sm:px-5 sm:pt-0 sm:pb-5">
        <BookButton slug={doctor.slug} workplaceId={doctor.workplaceId} />
      </div>
    </div>
  );
}
