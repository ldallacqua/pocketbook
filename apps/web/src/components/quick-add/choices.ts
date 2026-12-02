// Which account goes with each payment method in the quick-add sheet (design §6.5 defaults):
// Pix, débito and boleto use a bank account (main checking first), crédito is the card itself,
// dinheiro is the cash wallet. Pure functions, so the rules are unit-tested.
import type { LastChoice, PaymentMethod } from "@pocketbook/core";
import type { AccountOption } from "@/lib/entries";

export type PaymentChoice = { paymentMethod: PaymentMethod; accountId: string };

const isBank = (account: AccountOption) =>
  (account.type === "checking" || account.type === "savings") && account.currency === "BRL";

/** Accounts that can pay with `method`, best first. */
export function accountsForMethod(
  accounts: readonly AccountOption[],
  method: PaymentMethod,
): AccountOption[] {
  if (method === "credit") return accounts.filter((account) => account.type === "credit_card");
  if (method === "cash") {
    const cash = accounts.filter((account) => account.type === "cash");
    if (cash.length > 0) return cash;
  }
  const banks = accounts.filter(isBank);
  return [
    ...banks.filter((account) => account.type === "checking"),
    ...banks.filter((account) => account.type === "savings"),
  ];
}

/** The account where money usually comes and goes: the first BRL checking account. */
export function mainAccount(accounts: readonly AccountOption[]): AccountOption | undefined {
  return (
    accountsForMethod(accounts, "pix")[0] ??
    accounts.find((account) => account.type !== "credit_card") ??
    accounts[0]
  );
}

/** A remembered choice if it still fits; otherwise the method's first account. */
export function resolveChoice(
  accounts: readonly AccountOption[],
  wanted: Partial<LastChoice> | null | undefined,
): PaymentChoice | null {
  if (wanted?.paymentMethod) {
    const options = accountsForMethod(accounts, wanted.paymentMethod);
    const account = options.find((option) => option.id === wanted.accountId) ?? options[0];
    if (account) return { paymentMethod: wanted.paymentMethod, accountId: account.id };
  }
  return null;
}

/** The expense default: the last method used, else Pix from the main account. */
export function defaultChoice(
  accounts: readonly AccountOption[],
  last: LastChoice | null,
): PaymentChoice | null {
  for (const method of [last?.paymentMethod, "pix", "credit", "cash"] as const) {
    const choice = resolveChoice(accounts, {
      paymentMethod: method ?? undefined,
      accountId: method === last?.paymentMethod ? last?.accountId : undefined,
    });
    if (choice) return choice;
  }
  return null;
}

export type PaymentOption = {
  key: string;
  paymentMethod: PaymentMethod;
  /** Set for a credit card: the chip is the card itself. */
  card?: AccountOption;
};

/** The payment chips, in the design's order: Pix, Débito, each card, Boleto, Dinheiro. */
export function paymentOptions(accounts: readonly AccountOption[]): PaymentOption[] {
  const banks = accountsForMethod(accounts, "pix").length > 0;
  const cards = accounts.filter((account) => account.type === "credit_card");
  return [
    ...(banks
      ? [
          { key: "pix", paymentMethod: "pix" as const },
          { key: "debit", paymentMethod: "debit" as const },
        ]
      : []),
    ...cards.map((card) => ({ key: `credit:${card.id}`, paymentMethod: "credit" as const, card })),
    ...(banks ? [{ key: "boleto", paymentMethod: "boleto" as const }] : []),
    ...(accountsForMethod(accounts, "cash").length > 0
      ? [{ key: "cash", paymentMethod: "cash" as const }]
      : []),
  ];
}

/** Income lands anywhere but a credit card (the Deel wallet included). */
export function incomeAccounts(accounts: readonly AccountOption[]): AccountOption[] {
  return accounts.filter((account) => account.type !== "credit_card");
}

/** A transfer goes to another account of the same currency (BRL ↔ USD is a conversion). */
export function transferTargets(
  accounts: readonly AccountOption[],
  fromId: string | null,
): AccountOption[] {
  const from = accounts.find((account) => account.id === fromId);
  return accounts.filter(
    (account) => account.id !== fromId && (!from || account.currency === from.currency),
  );
}
