import { PRACTICE } from "@/lib/practice";
import { db } from "@/lib/turso";

// A treatment as the site reads it from the `treatments` table
// (packages/db, migration 020_booking_catalog). `priceFrom` is in the
// currency's minor unit (pence).
export type Treatment = {
  slug: string;
  name: string;
  minutes: number;
  priceFrom: number;
};

// The table is a migration, applied before the Worker deploys. A database
// without it (locally, before `pnpm db:migrate:local`) is told apart from any
// other failure so a page can say so instead of failing.
const NO_TABLE = /no such table: treatments\b/;

export class TreatmentsMissingError extends Error {
  constructor() {
    super("The database has no treatments table yet: apply the migrations.");
    this.name = "TreatmentsMissingError";
  }
}

function toTreatment(row: Record<string, unknown>): Treatment {
  return {
    slug: String(row.slug),
    name: String(row.name),
    minutes: Number(row.minutes),
    priceFrom: Number(row.price_from),
  };
}

async function query(sql: string, args: unknown[] = []) {
  try {
    return await db.execute({ sql, args });
  } catch (error) {
    if (NO_TABLE.test(String(error))) throw new TreatmentsMissingError();
    throw error;
  }
}

/** Every treatment the practice offers, in the order patients see them. */
export async function listTreatments(): Promise<Treatment[]> {
  const result = await query("SELECT slug, name, minutes, price_from FROM treatments ORDER BY position");
  return result.rows.map(toTreatment);
}

/** The treatment with that short name, or null when there is none. */
export async function getTreatment(slug: string): Promise<Treatment | null> {
  const result = await query("SELECT slug, name, minutes, price_from FROM treatments WHERE slug = ?", [slug]);
  const row = result.rows[0];
  return row ? toTreatment(row) : null;
}

/** "£45" for whole amounts, "£45.50" otherwise, in the practice's currency. */
export function formatPrice(minorUnits: number): string {
  const whole = minorUnits % 100 === 0;
  return new Intl.NumberFormat(PRACTICE.locale, {
    style: "currency",
    currency: PRACTICE.currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(minorUnits / 100);
}
