import { describe, expect, it } from "vitest";
import { listAccounts } from "../accounts/service";
import { setupTestDatabase } from "../test-support";
import { listTransactions } from "../transactions/service";
import { seedFictionalData } from "./seed";

const db = setupTestDatabase();

describe("fictional seed", () => {
  it("fills an empty database through the services", async () => {
    const summary = await seedFictionalData(db.t.db, "2026-11-30");
    expect(summary).toMatchObject({ status: "seeded", accounts: 5 });

    const accounts = await listAccounts(db.t.db);
    expect(accounts.map((a) => a.type)).toEqual([
      "checking",
      "savings",
      "usd_wallet",
      "credit_card",
      "cash",
    ]);
    // The card statement was paid in full, so the card is back to only this month's purchases.
    expect(accounts.find((a) => a.type === "credit_card")?.balanceCents).toBeLessThan(0);
    expect(accounts.find((a) => a.type === "checking")?.balanceCents).toBeGreaterThan(0);

    const all = await listTransactions(db.t.db, { limit: 200 });
    expect(all.items).toHaveLength(summary.status === "seeded" ? summary.transactions : 0);
    expect(all.items.every((t) => t.occurredOn <= "2026-11-30")).toBe(true);
    const uncategorized = await listTransactions(db.t.db, { categoryId: null });
    expect(uncategorized.items.length).toBeGreaterThan(0);
  });

  it("never touches a database that already has data", async () => {
    await seedFictionalData(db.t.db, "2026-11-30");
    expect(await seedFictionalData(db.t.db, "2026-11-30")).toMatchObject({ status: "skipped" });
  });
});
