// `pnpm db:seed`: fills an empty development database with fictional data.
import { createDatabase } from "@pocketbook/db";
import { requireDatabaseUrl } from "@pocketbook/db/env";
import { seedFictionalData } from "./seed";

const { db, close } = createDatabase(requireDatabaseUrl(), { max: 1 });
try {
  const summary = await seedFictionalData(db);
  console.log(
    summary.status === "seeded"
      ? `✓ fictional data: ${summary.accounts} accounts, ${summary.transactions} entries`
      : `• ${summary.reason}`,
  );
} finally {
  await close();
}
