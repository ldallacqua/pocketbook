import { authPasskeys, authUsers } from "@pocketbook/db";
import { describe, expect, it } from "vitest";
import { setupTestDatabase } from "../test-support";
import { hasPasskeys, ownerExists } from "./owner";

const db = setupTestDatabase();

describe("owner", () => {
  it("knows whether the owner and a passkey exist", async () => {
    expect(await ownerExists(db.t.db)).toBe(false);
    expect(await hasPasskeys(db.t.db)).toBe(false);
    await db.t.db
      .insert(authUsers)
      .values({ id: "u1", name: "Owner", email: "owner@pocketbook.local" });
    await db.t.db.insert(authPasskeys).values({
      id: "p1",
      userId: "u1",
      publicKey: "key",
      credentialID: "cred",
      counter: 0,
      deviceType: "singleDevice",
      backedUp: false,
    });
    expect(await ownerExists(db.t.db)).toBe(true);
    expect(await hasPasskeys(db.t.db)).toBe(true);
  });
});
