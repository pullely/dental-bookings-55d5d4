import Link from "next/link";
import { notFound } from "next/navigation";

import { MigrationsNotice } from "../../migrations-notice";
import { type Treatment, TreatmentsMissingError, formatPrice, getTreatment } from "@/lib/treatments";

// Booking for one treatment. BK-1 opens it with the chosen treatment at the
// top; the day's times (BK-2) arrive below it.
export const dynamic = "force-dynamic";

export default async function BookTreatmentPage({ params }: { params: Promise<{ treatment: string }> }) {
  const { treatment: slug } = await params;

  let treatment: Treatment | null;
  try {
    treatment = await getTreatment(decodeURIComponent(slug));
  } catch (error) {
    if (!(error instanceof TreatmentsMissingError)) throw error;
    return (
      <main className="mx-auto max-w-2xl px-6 py-24">
        <MigrationsNotice table="treatments" />
      </main>
    );
  }
  if (!treatment) notFound();

  return (
    <main className="mx-auto max-w-2xl space-y-8 px-6 py-24">
      <Link href="/" className="text-sm text-gray-500 underline">
        All treatments
      </Link>

      <section className="space-y-1" data-treatment={treatment.slug}>
        <p className="text-sm uppercase tracking-wide text-gray-500">Booking</p>
        <h1 className="text-3xl font-medium">{treatment.name}</h1>
        <p className="text-gray-600">
          {treatment.minutes} minutes · from {formatPrice(treatment.priceFrom)}
        </p>
      </section>

      <p className="rounded-md border border-gray-200 p-4 text-gray-600">
        Times for this treatment are not open for booking online yet.
      </p>
    </main>
  );
}
