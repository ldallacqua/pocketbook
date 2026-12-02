import "server-only";
import type { AccountWithBalance } from "@pocketbook/core/server";
import type { CategoryRow } from "@pocketbook/db";
import type { AccountOption, CategoryOption } from "@/lib/entries";

// Only the fields the screens need cross to the client.

export const toAccountOption = ({
  id,
  name,
  type,
  currency,
}: AccountWithBalance): AccountOption => ({
  id,
  name,
  type,
  currency,
});

export const toCategoryOption = ({
  id,
  kind,
  systemKey,
  name,
  icon,
  colorSlot,
}: CategoryRow): CategoryOption => ({ id, kind, systemKey, name, icon, colorSlot });
