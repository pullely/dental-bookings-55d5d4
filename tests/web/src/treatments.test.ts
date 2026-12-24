import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import * as path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";

// The site's database in these tests is real SQLite (D1's engine, through
// node:sqlite) with the real migration files applied, behind a stand-in for
// the Worker's D1 binding. So the pages read the seeded treatment list
// exactly as the Worker does after a deploy.
type Row = Record<string, unknown>;
interface Sqlite {
  exec(sql: string): void;
  prepare(sql: string): { all(...params: unknown[]): Row[] };
}
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
  DatabaseSync: new (file: string) => Sqlite;
};
const migrationsDir = path.resolve(__dirname, "../../../packages/db/src/migrations");

let sqlite: Sqlite;
function migrate(db: Sqlite) {
  for (const dir of readdirSync(migrationsDir).sort()) {
    db.exec(readFileSync(path.join(migrationsDir, dir, "up.sql"), "utf8"));
  }
}

const d1 = {
  prepare(sql: string) {
    let args: unknown[] = [];
    const stmt = {
      bind(...a: unknown[]) {
        args = a;
        return stmt;
      },
      async all() {
        try {
          return { results: sqlite.prepare(sql).all(...args), meta: { changes: 0 } };
        } catch (error) {
          // D1's wording for a failed statement.
          throw new Error(`D1_ERROR: ${error instanceof Error ? error.message : String(error)}: SQLITE_ERROR`);
        }
      },
    };
    return stmt;
  },
};
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: vi.fn(async () => ({ env: { DB: d1 } })),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

beforeEach(() => {
  sqlite = new DatabaseSync(":memory:");
  migrate(sqlite);
});

async function render(page: Promise<ReactElement> | ReactElement): Promise<string> {
  return renderToStaticMarkup(await page);
}

describe("reading the treatment list (lib/treatments)", () => {
  it("reads every treatment held for the practice, in the practice's order", async () => {
    const { listTreatments } = await import("@/lib/treatments");
    expect(await listTreatments()).toEqual([
      { slug: "check-up", name: "Check-up", minutes: 30, priceFrom: 4500 },
      { slug: "hygienist-clean", name: "Hygienist clean", minutes: 45, priceFrom: 6500 },
      { slug: "filling", name: "Filling", minutes: 60, priceFrom: 12000 },
      { slug: "whitening", name: "Whitening", minutes: 90, priceFrom: 25000 },
    ]);
  });

  it("follows the table, not a list in the code: a treatment added there is listed", async () => {
    sqlite
      .prepare("INSERT INTO treatments (slug, name, minutes, price_from, position) VALUES (?, ?, ?, ?, ?)")
      .all("root-canal", "Root canal", 120, 40000, 0);
    const { listTreatments } = await import("@/lib/treatments");
    const slugs = (await listTreatments()).map((t) => t.slug);
    expect(slugs).toEqual(["root-canal", "check-up", "hygienist-clean", "filling", "whitening"]);
  });

  it("finds one treatment by its short name, and nothing for an unknown one", async () => {
    const { getTreatment } = await import("@/lib/treatments");
    expect(await getTreatment("filling")).toEqual({ slug: "filling", name: "Filling", minutes: 60, priceFrom: 12000 });
    expect(await getTreatment("nope")).toBeNull();
  });

  it("tells a database without its migrations apart from any other failure", async () => {
    const { listTreatments, TreatmentsMissingError } = await import("@/lib/treatments");
    sqlite = new DatabaseSync(":memory:");
    await expect(listTreatments()).rejects.toBeInstanceOf(TreatmentsMissingError);

    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    vi.mocked(getCloudflareContext).mockRejectedValueOnce(new Error("D1_ERROR: network down"));
    await expect(listTreatments()).rejects.toThrow("network down");
  });

  it("writes prices in the practice's currency", async () => {
    const { formatPrice } = await import("@/lib/treatments");
    expect(formatPrice(4500)).toBe("£45");
    expect(formatPrice(4550)).toBe("£45.50");
  });

  it("refuses a treatment whose length is not whole 15-minute steps", () => {
    expect(() =>
      sqlite
        .prepare("INSERT INTO treatments (slug, name, minutes, price_from, position) VALUES (?, ?, ?, ?, ?)")
        .all("odd", "Odd", 20, 100, 9),
    ).toThrow(/CHECK constraint failed/);
  });
});

describe("the treatments page (/)", () => {
  it("lists every treatment held for the practice, with its length in minutes and price from", async () => {
    const { default: TreatmentsPage } = await import("@/app/page");
    const html = await render(TreatmentsPage());
    expect(html).toContain('data-treatments="4"');
    for (const [name, minutes, price] of [
      ["Check-up", 30, "£45"],
      ["Hygienist clean", 45, "£65"],
      ["Filling", 60, "£120"],
      ["Whitening", 90, "£250"],
    ]) {
      expect(html).toContain(name);
      expect(html).toContain(`${minutes} minutes · from ${price}`);
    }
  });

  it("links each treatment to booking with that treatment chosen", async () => {
    const { default: TreatmentsPage } = await import("@/app/page");
    const html = await render(TreatmentsPage());
    const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(links).toEqual(["/book/check-up", "/book/hygienist-clean", "/book/filling", "/book/whitening"]);
  });

  it("no longer shows the to-do list", async () => {
    const { default: TreatmentsPage } = await import("@/app/page");
    const html = await render(TreatmentsPage());
    expect(html).not.toMatch(/todo/i);
  });

  it("names the missing migrations instead of failing the page", async () => {
    sqlite = new DatabaseSync(":memory:");
    const { default: TreatmentsPage } = await import("@/app/page");
    const html = await render(TreatmentsPage());
    expect(html).toContain('role="alert"');
    expect(html).toContain("db:migrate:local");
    expect(html).not.toContain("data-treatments");
  });
});

describe("booking for a treatment (/book/<treatment>)", () => {
  it("opens with the chosen treatment at the top", async () => {
    const { default: BookTreatmentPage } = await import("@/app/book/[treatment]/page");
    const html = await render(BookTreatmentPage({ params: Promise.resolve({ treatment: "whitening" }) }));
    expect(html).toContain('data-treatment="whitening"');
    expect(html).toMatch(/<h1[^>]*>Whitening<\/h1>/);
    expect(html).toContain("90 minutes · from £250");
    expect(html).not.toContain("Check-up");
  });

  it("is not found for a treatment the practice does not offer", async () => {
    const { default: BookTreatmentPage } = await import("@/app/book/[treatment]/page");
    await expect(BookTreatmentPage({ params: Promise.resolve({ treatment: "brain-surgery" }) })).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
  });
});
