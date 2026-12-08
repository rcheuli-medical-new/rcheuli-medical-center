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

export function DoctorProfile({ doctor }: { doctor: PreviewDoctor }) {
  const { t, lang } = useLanguage();
  const copy = doctor.locales[lang];
  const name = copy.name || doctor.locales.en.name;
  const about = cleanAbout(copy.about);
  const specialties = copy.specialties.filter(Boolean);

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/doctors"
        className="text-sm font-medium text-brand-red hover:text-brand-red-dark"
      >
        ← {t.doctorsBack}
      </Link>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[320px_1fr]">
        <div className="overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-sm">
          <div className="relative aspect-[4/5] overflow-hidden bg-surface-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={doctor.photoUrl || DOCTOR_PLACEHOLDER}
              alt={name}
              className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-5">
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

          <h1 className="text-3xl font-[700] tracking-tight text-foreground sm:text-4xl">
            {name}
          </h1>

          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 text-foreground/80">
            {doctor.priceAmount != null && (
              <p>
                <span className="text-sm text-foreground/55">{t.doctorsPrice}</span>
                <span className="ml-2 text-lg font-semibold text-brand-yellow-dark">
                  {doctor.priceAmount} GEL
                </span>
                {doctor.durationMinutes != null && (
                  <span className="ml-2 text-sm text-foreground/50">
                    {doctor.durationMinutes} {t.doctorsMinutes}
                  </span>
                )}
              </p>
            )}
            {copy.hours && (
              <p className="text-sm">
                <span className="text-foreground/55">{t.doctorsHours}: </span>
                {copy.hours}
              </p>
            )}
          </div>

          {doctor.languages.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-foreground/60">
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

          <div className="max-w-xs">
            <BookButton slug={doctor.slug} workplaceId={doctor.workplaceId} />
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {about && (
          <section className="lg:col-span-2">
            <h2 className="text-xl font-[700] text-foreground">{t.doctorsAbout}</h2>
            <div className="mt-3 h-1 w-12 rounded-full bg-brand-red" />
            <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-foreground/75">
              {about}
            </p>
          </section>
        )}

        {copy.experience.length > 0 && (
          <section>
            <h2 className="text-xl font-[700] text-foreground">
              {t.doctorsExperience}
            </h2>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-foreground/75">
              {copy.experience.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {copy.education.length > 0 && (
          <section>
            <h2 className="text-xl font-[700] text-foreground">
              {t.doctorsEducation}
            </h2>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-foreground/75">
              {copy.education.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
