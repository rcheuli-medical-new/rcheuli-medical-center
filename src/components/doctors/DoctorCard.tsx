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
}: {
  doctor: PreviewDoctor;
  bioLines?: 2 | 3;
}) {
  const { t, lang } = useLanguage();
  const copy = doctor.locales[lang];
  const name = copy.name || doctor.locales.en.name;
  const bio = cleanAbout(copy.about);
  const specialties = copy.specialties.filter(Boolean);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-sm">
      <Link href={`/doctors/${doctor.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-[4/5] w-full bg-surface-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={doctor.photoUrl || DOCTOR_PLACEHOLDER}
            alt={name}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          {specialties.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {specialties.map((specialty) => (
                <span
                  key={specialty}
                  className="rounded-full bg-brand-yellow/15 px-2.5 py-1 text-xs font-medium text-brand-yellow-dark"
                >
                  {specialty}
                </span>
              ))}
            </div>
          )}

          <h3 className="text-lg font-[700] text-foreground">{name}</h3>

          {bio && (
            <p
              className={`${
                bioLines === 2 ? "line-clamp-2" : "line-clamp-3"
              } text-sm leading-relaxed text-foreground/65`}
            >
              {bio}
            </p>
          )}

          {doctor.priceAmount != null && (
            <p className="text-sm font-semibold text-brand-yellow-dark">
              {doctor.priceAmount} GEL
            </p>
          )}

          {doctor.languages.length > 0 && (
            <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-border-soft pt-3 text-xs text-foreground/60">
              <span className="font-medium">{t.doctorsLanguagesLabel}</span>
              {doctor.languages.map((code) => (
                <span
                  key={code}
                  className="rounded-full border border-border-soft px-2 py-0.5 text-foreground/70"
                >
                  {LANGUAGE_NAMES[code]?.[lang] ?? code}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>

      <div className="px-5 pb-5">
        <BookButton slug={doctor.slug} workplaceId={doctor.workplaceId} />
      </div>
    </div>
  );
}
