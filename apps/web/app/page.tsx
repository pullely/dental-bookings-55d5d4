import Link from "next/link";

import { MigrationsNotice } from "./migrations-notice";
import { SITE_NAME } from "@/lib/site";
import { type Treatment, TreatmentsMissingError, formatPrice, listTreatments } from "@/lib/treatments";

// The treatments page. It reads D1 on every request (the Worker's
// static-assets cache is read-only, so nothing is pre-rendered).
export const dynamic = "force-dynamic";

export default async function TreatmentsPage() {
  let treatments: Treatment[] | null;
  try {
    treatments = await listTreatments();
  } catch (error) {
    if (!(error instanceof TreatmentsMissingError)) throw error;
    treatments = null;
  }

  return (
    <main className="mx-auto max-w-2xl space-y-10 px-6 py-24">
      <div className="space-y-3 text-center">
        <h1 className="text-3xl font-medium">{SITE_NAME}</h1>
        <p className="text-gray-500">Choose a treatment to see the times that fit it.</p>
      </div>

      {treatments === null ? (
        <MigrationsNotice table="treatments" />
      ) : (
        // `data-treatments` is the number of treatments this render read from
        // D1: the deploy's smoke looks for it, because only a Worker that
        // queried the migrated, seeded table renders it.
        <ul className="space-y-3" data-treatments={treatments.length}>
          {treatments.map((treatment) => (
            <li key={treatment.slug}>
              <Link
                href={`/book/${encodeURIComponent(treatment.slug)}`}
                className="flex items-center justify-between rounded-md border border-gray-200 p-4 hover:border-gray-400 hover:bg-gray-50"
              >
                <span className="font-medium">{treatment.name}</span>
                <span className="text-sm text-gray-600">
                  {treatment.minutes} minutes · from {formatPrice(treatment.priceFrom)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
