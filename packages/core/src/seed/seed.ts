// Fictional data for development, screenshots and demos. It goes through the same services as
// the UI (never straight to the database) and only ever fills an EMPTY database, so it can never
// mix with real data. Every name and amount here is made up.
import { type Database, operations } from "@pocketbook/db";
import { count } from "drizzle-orm";
import { createAccount } from "../accounts/service";
import { ensureDefaultCategories, listCategories } from "../categories/service";
import { addDays, type BusinessDate, todayBusinessDate } from "../dates";
import type { PaymentMethod } from "../index";
import { SYSTEM, type WriteContext } from "../operations/context";
import { createTransaction, createTransfer } from "../transactions/service";

export type SeedSummary =
  | { status: "seeded"; accounts: number; transactions: number }
  | { status: "skipped"; reason: string };

type Entry = {
  account: "checking" | "card" | "cash" | "usd";
  kind: "expense" | "income";
  cents: number;
  daysAgo: number;
  description: string;
  category: string | null;
  method?: PaymentMethod;
};

/** Small deterministic wobble so repeated purchases do not all cost the same. */
const wobble = (base: number, i: number) => base + ((i * 7919) % 13) * 37 - 200;

function entries(): Entry[] {
  const list: Entry[] = [];
  for (const monthAgo of [1, 0]) {
    const d = (day: number) => monthAgo * 30 + day;
    list.push(
      {
        account: "usd",
        kind: "income",
        cents: 320_000,
        daysAgo: d(26),
        description: "Pagamento do cliente",
        category: "salary",
      },
      {
        account: "checking",
        kind: "expense",
        cents: 185_000,
        daysAgo: d(24),
        description: "Aluguel",
        category: "housing",
        method: "pix",
      },
      {
        account: "checking",
        kind: "expense",
        cents: 14_237 + monthAgo * 913,
        daysAgo: d(20),
        description: "Conta de luz",
        category: "utilities",
        method: "boleto",
      },
      {
        account: "checking",
        kind: "expense",
        cents: 9_990,
        daysAgo: d(19),
        description: "Internet",
        category: "utilities",
        method: "debit",
      },
      {
        account: "card",
        kind: "expense",
        cents: 3_990,
        daysAgo: d(17),
        description: "Streaming de filmes",
        category: "subscriptions",
        method: "credit",
      },
      {
        account: "card",
        kind: "expense",
        cents: 11_990,
        daysAgo: d(16),
        description: "Academia do bairro",
        category: "health",
        method: "credit",
      },
      {
        account: "checking",
        kind: "expense",
        cents: 8_400,
        daysAgo: d(9),
        description: "DAS do mês",
        category: "taxes_and_fees",
        method: "boleto",
      },
    );
    for (let week = 0; week < 4; week++) {
      const i = monthAgo * 4 + week;
      const day = d(week * 7 + 2);
      list.push(
        {
          account: "card",
          kind: "expense",
          cents: wobble(31_000, i),
          daysAgo: day,
          description: "Mercado da esquina",
          category: "groceries",
          method: "credit",
        },
        {
          account: "card",
          kind: "expense",
          cents: 4_590,
          daysAgo: day + 1,
          description: "Delivery de pizza",
          category: "restaurants",
          method: "credit",
        },
        {
          account: "checking",
          kind: "expense",
          cents: wobble(2_350, i),
          daysAgo: day + 3,
          description: "Corrida de aplicativo",
          category: "transport",
          method: "pix",
        },
        {
          account: "cash",
          kind: "expense",
          cents: 750,
          daysAgo: day + 4,
          description: "Café da padaria",
          category: "restaurants",
          method: "cash",
        },
      );
    }
  }
  list.push(
    {
      account: "checking",
      kind: "expense",
      cents: 6_780,
      daysAgo: 3,
      description: "Farmácia",
      category: null,
      method: "debit",
    },
    {
      account: "card",
      kind: "expense",
      cents: 12_900,
      daysAgo: 1,
      description: "Presente de aniversário",
      category: null,
      method: "credit",
    },
    {
      account: "checking",
      kind: "income",
      cents: 25_000,
      daysAgo: 5,
      description: "Reembolso da passagem",
      category: "refund",
      method: "pix",
    },
  );
  return list.filter((entry) => entry.daysAgo >= 0);
}

export async function seedFictionalData(
  db: Database,
  today: BusinessDate = todayBusinessDate(),
): Promise<SeedSummary> {
  const [existing] = await db.select({ total: count() }).from(operations);
  if ((existing?.total ?? 0) > 0) {
    return {
      status: "skipped",
      reason: "The database already has data; the fictional seed only fills an empty database.",
    };
  }

  const ctx: WriteContext = { db, actor: SYSTEM, source: "manual" };
  const start = addDays(today, -60);
  const account = async (
    name: string,
    type: Parameters<typeof createAccount>[1]["type"],
    currency: "BRL" | "USD",
    openingBalanceCents: number,
    institution?: string,
  ) =>
    (
      await createAccount(ctx, {
        name,
        type,
        currency,
        openingBalanceCents,
        openingDate: start,
        institution,
      })
    ).result.account;

  // Income arrives in USD; until FX conversions exist (stage 7) the checking account lives on its
  // opening balance, so it starts high enough to stay positive over the two fictional months.
  const accounts = {
    checking: await account("Conta corrente", "checking", "BRL", 848_235, "Banco Exemplo"),
    savings: await account("Reserva de emergência", "savings", "BRL", 1_200_000, "Banco Exemplo"),
    usd: await account("Carteira em dólar", "usd_wallet", "USD", 135_000),
    card: await account("Cartão de crédito", "credit_card", "BRL", -118_490, "Banco Exemplo"),
    cash: await account("Dinheiro", "cash", "BRL", 12_000),
  };

  await ensureDefaultCategories(ctx);
  const categoryIds = new Map(
    (await listCategories(db)).map((category) => [category.systemKey, category.id]),
  );

  let transactions = 0;
  for (const entry of entries()) {
    await createTransaction(ctx, {
      accountId: accounts[entry.account].id,
      kind: entry.kind,
      amountCents: entry.cents,
      occurredOn: addDays(today, -entry.daysAgo),
      description: entry.description,
      categoryId: entry.category ? categoryIds.get(entry.category) : null,
      paymentMethod: entry.method ?? null,
    });
    transactions += 1;
  }

  const transfers = [
    {
      from: "checking",
      to: "savings",
      cents: 50_000,
      daysAgo: 28,
      description: "Aporte na reserva",
    },
    {
      from: "checking",
      to: "card",
      cents: 118_490,
      daysAgo: 22,
      description: "Pagamento da fatura",
    },
    {
      from: "checking",
      to: "savings",
      cents: 50_000,
      daysAgo: 2,
      description: "Aporte na reserva",
    },
  ] as const;
  for (const transfer of transfers) {
    await createTransfer(ctx, {
      fromAccountId: accounts[transfer.from].id,
      toAccountId: accounts[transfer.to].id,
      amountCents: transfer.cents,
      occurredOn: addDays(today, -transfer.daysAgo),
      description: transfer.description,
      paymentMethod: "pix",
    });
    transactions += 2;
  }

  // Opening balances are entries too.
  transactions += Object.keys(accounts).length;
  return { status: "seeded", accounts: Object.keys(accounts).length, transactions };
}
