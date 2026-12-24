import { beforeEach, describe, expect, it, vi } from "vitest";

// A tiny stand-in for a D1 binding that records what it is asked and answers
// with fixed rows: enough to check the libSQL `execute` shape over D1.
const calls: { sql: string; args: unknown[] }[] = [];
const d1 = {
  prepare(sql: string) {
    let args: unknown[] = [];
    const stmt = {
      bind(...a: unknown[]) {
        args = a;
        return stmt;
      },
      async all() {
        calls.push({ sql, args });
        return sql.startsWith("SELECT")
          ? { results: [{ slug: "check-up" }], meta: { changes: 0 } }
          : { results: [], meta: { changes: 1 } };
      },
    };
    return stmt;
  },
};
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: vi.fn(async () => ({ env: { DB: d1 } })),
}));

beforeEach(() => {
  calls.length = 0;
});

describe("lib/turso (the libSQL execute shape over D1)", () => {
  it("runs a plain statement and a parameterised one", async () => {
    const { db } = await import("@/lib/turso");
    const write = await db.execute({ sql: "UPDATE t SET x = ? WHERE y = ?", args: [1, "a"] });
    expect(write).toEqual({ rows: [], rowsAffected: 1 });
    const read = await db.execute("SELECT slug FROM treatments");
    expect(read.rows).toEqual([{ slug: "check-up" }]);
    expect(calls).toEqual([
      { sql: "UPDATE t SET x = ? WHERE y = ?", args: [1, "a"] },
      { sql: "SELECT slug FROM treatments", args: [] },
    ]);
  });
});
