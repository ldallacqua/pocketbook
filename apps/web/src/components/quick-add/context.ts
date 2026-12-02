"use client";

import type { PaymentMethod } from "@pocketbook/core";
import { createContext, useContext } from "react";

export type EntryType = "expense" | "income" | "transfer";

/** Fields to start the sheet with, for "Duplicar" (design §6.4). */
export type QuickAddPrefill = {
  amountCents?: number;
  categoryId?: string | null;
  paymentMethod?: PaymentMethod | null;
  accountId?: string;
  toAccountId?: string;
  description?: string;
};

export type QuickAddApi = {
  open: (type?: EntryType, prefill?: QuickAddPrefill) => void;
};

export const QuickAddContext = createContext<QuickAddApi>({ open: () => {} });

export function useQuickAdd(): QuickAddApi {
  return useContext(QuickAddContext);
}
