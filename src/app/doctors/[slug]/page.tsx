import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { DoctorProfile } from "@/components/doctors/DoctorProfile";
import { getPreviewDoctor, getPreviewDoctors } from "@/lib/clinic-preview";

export const revalidate = 0;

export function generateStaticParams() {
  return getPreviewDoctors().map((doctor) => ({ slug: doctor.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doctor = getPreviewDoctor(slug);
  if (!doctor) return { title: "Rcheuli Medical Center" };
  const name = doctor.locales.ru.name || doctor.locales.en.name;
  const specialty = doctor.locales.ru.specialties[0] ?? "";
  return {
    title: specialty
      ? `${name} — ${specialty} — Rcheuli Medical Center`
      : `${name} — Rcheuli Medical Center`,
  };
}

export default async function DoctorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doctor = getPreviewDoctor(slug);
  if (!doctor) notFound();

  return (
    <>
      <Header />
      <main className="flex-1">
        <DoctorProfile doctor={doctor} />
      </main>
      <Footer />
    </>
  );
}
