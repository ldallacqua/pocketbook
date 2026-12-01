// Shared setup for integration tests: one PGlite database per test file, emptied before each test.
import { createTestDatabase, type TestDatabase } from "@pocketbook/db/testing";
import { afterAll, beforeAll, beforeEach, expect } from "vitest";
import { createAccount } from "./accounts/service";
import { type DomainErrorCode, isDomainError } from "./errors";
import { OWNER, type WriteContext } from "./operations/context";

export function setupTestDatabase() {
  const state = {} as { t: TestDatabase; ctx: WriteContext };
  beforeAll(async () => {
    state.t = await createTestDatabase();
    state.ctx = { db: state.t.db, actor: OWNER, source: "manual" };
  });
  afterAll(() => state.t.close());
  beforeEach(() => state.t.reset());
  return state;
}

export async function expectDomainError(promise: Promise<unknown>, code: DomainErrorCode) {
  try {
    await promise;
  } catch (error) {
    expect(isDomainError(error) ? error.code : error).toBe(code);
    return error;
  }
  throw new Error(`expected DomainError "${code}"`);
}

export async function newAccount(
  ctx: WriteContext,
  overrides: Partial<Parameters<typeof createAccount>[1]> = {},
) {
  const { result } = await createAccount(ctx, {
    name: "Conta corrente",
    type: "checking",
    currency: "BRL",
    openingDate: "2026-11-01",
    ...overrides,
  });
  return result.account;
}
