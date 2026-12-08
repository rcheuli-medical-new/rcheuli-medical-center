"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import {
  BIGMED_DOCTOR_EMBED_ID,
  bigmedProfileUrl,
} from "@/lib/clinic-preview";

export function BookButton({
  slug,
  workplaceId,
}: {
  slug: string;
  workplaceId: string;
}) {
  const { t, lang } = useLanguage();
  const embedProps = BIGMED_DOCTOR_EMBED_ID
    ? {
        "data-bigmed-button": BIGMED_DOCTOR_EMBED_ID,
        "data-bigmed-doctor": workplaceId,
        "data-bigmed-locale": lang,
      }
    : {};

  return (
    <a
      href={bigmedProfileUrl(lang, slug)}
      {...embedProps}
      className="book_doctor_btn inline-flex w-full items-center justify-center rounded-full bg-brand-red px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark"
    >
      {t.doctorsBook}
    </a>
  );
}
