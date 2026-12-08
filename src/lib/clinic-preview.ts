import doctorsJson from "@/data/bigmed/doctors.json";
import diagnosticsJson from "@/data/bigmed/diagnostics.json";
import type { Lang } from "@/types/database";
import type { Service, ServiceCategory } from "@/types/database";

export type PreviewLocale = {
  name: string;
  photo_url: string;
  specialties: string[];
  about: string;
  experience: string[];
  education: string[];
  hours: string;
};

export type PreviewDoctor = {
  slug: string;
  workplaceId: string;
  bookingMode: string | null;
  priceAmount: number | null;
  durationMinutes: number | null;
  languages: string[];
  phone: string | null;
  photoUrl: string | null;
  locales: Record<Lang, PreviewLocale>;
};

type RawDoctor = {
  slug: string;
  workplace_id: string | null;
  booking_mode: string | null;
  price_amount: number | null;
  duration_minutes: number | null;
  languages: string[];
  phone: string | null;
  photo_url: string;
  locales: Record<Lang, PreviewLocale>;
};

const rawDoctors = doctorsJson as RawDoctor[];

export const DOCTOR_PLACEHOLDER = "/images/doctors/placeholder.svg";

function profileScore(doctor: PreviewDoctor): number {
  const copies = Object.values(doctor.locales);
  const hasAbout = copies.some((copy) => cleanAbout(copy.about).length >= 80);
  const hasHistory = copies.some(
    (copy) => copy.education.length > 0 || copy.experience.length > 0
  );
  const hasHours = copies.some((copy) => copy.hours.trim().length > 0);
  let score = 0;
  if (doctor.photoUrl) score += 4;
  if (hasAbout) score += 2;
  if (hasHistory) score += 2;
  if (hasHours) score += 1;
  return score;
}

export function cleanAbout(text: string): string {
  const cut = text.search(/\n\*\*(Education|Образование|განათლება)/);
  const sliced = cut === -1 ? text : text.slice(0, cut);
  return sliced
    .replace(/\*\*/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function getPreviewDoctors(): PreviewDoctor[] {
  return rawDoctors
    .map((doctor, index) => ({
      index,
      doctor: {
        slug: doctor.slug,
        workplaceId: doctor.workplace_id ?? "",
        bookingMode: doctor.booking_mode,
        priceAmount: doctor.price_amount,
        durationMinutes: doctor.duration_minutes,
        languages: doctor.languages ?? [],
        phone: doctor.phone,
        photoUrl: doctor.photo_url?.startsWith("/") ? doctor.photo_url : null,
        locales: doctor.locales,
      } satisfies PreviewDoctor,
    }))
    .sort((a, b) => {
      const byScore = profileScore(b.doctor) - profileScore(a.doctor);
      return byScore || a.index - b.index;
    })
    .map((entry) => entry.doctor);
}

export function getPreviewDoctor(slug: string): PreviewDoctor | undefined {
  return getPreviewDoctors().find((doctor) => doctor.slug === slug);
}

export function bigmedProfileUrl(lang: Lang, slug: string): string {
  if (lang === "ka") return `https://bigmed.ge/doctors/${slug}`;
  return `https://bigmed.ge/${lang}/doctors/${slug}`;
}

/** Shared BigMed placement. Each doctor is chosen with data-bigmed-doctor. */
export const BIGMED_DOCTOR_EMBED_ID =
  process.env.NEXT_PUBLIC_BIGMED_DOCTOR_EMBED_ID ||
  "emb_01m9b92se0j9wpsbrk0w3st0r8";

type RawDiagnostic = {
  slug: string;
  price: number | null;
  title: Partial<Record<Lang, string>>;
  subtitle: Partial<Record<Lang, string>>;
  sort_order?: number;
};

function titled(item: RawDiagnostic, lang: Lang): string {
  const title = item.title[lang] || item.title.en || item.title.ru || item.slug;
  const subtitle = item.subtitle[lang] || "";
  return subtitle ? `${title} — ${subtitle}` : title;
}

export function withPreviewDiagnostics(
  categories: ServiceCategory[],
  services: Service[]
): Service[] {
  const diagnostics = categories.find(
    (category) =>
      category.title_ru.startsWith("Функциональная диагностика") ||
      category.title_en.includes("Diagnostics")
  );
  if (!diagnostics) return services;

  const preview = (diagnosticsJson as RawDiagnostic[]).map((item, index) => ({
    id: `preview-dx-${item.slug}`,
    category_id: diagnostics.id,
    title_ru: titled(item, "ru"),
    title_ka: titled(item, "ka"),
    title_en: titled(item, "en"),
    price: item.price,
    old_price: null,
    currency: "GEL",
    sort_order: item.sort_order ?? index + 1,
    is_featured: index < 4 && item.price != null,
    is_planned: false,
  }));

  const withoutGenericUltrasound = services.filter(
    (service) =>
      service.title_ru !== "Ультразвуковые исследования" &&
      service.title_ru !== "Эхокардиография"
  );

  return [...preview, ...withoutGenericUltrasound];
}
