import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { DoctorsPageContent } from "@/components/doctors/DoctorsPageContent";
import { getPreviewDoctors } from "@/lib/clinic-preview";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Наши врачи — Rcheuli Medical Center",
};

export default async function DoctorsPage() {
  const doctors = getPreviewDoctors();

  return (
    <>
      <Header />
      <main className="flex-1">
        <DoctorsPageContent doctors={doctors} />
      </main>
      <Footer />
    </>
  );
}
