import {
  type Currency,
  formatMoneyName,
  formatMoneyParts,
  isLocale,
  type MoneyPart,
  type MoneySign,
  money,
  toDecimalString,
} from "@pocketbook/core";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export type MoneyTone = "expense" | "income" | "transfer" | "neutral";

const toneClass: Record<MoneyTone, string> = {
  expense: "text-foreground",
  income: "text-income",
  transfer: "text-transfer",
  neutral: "text-foreground",
};

const sizeClass = {
  row: "text-money-row",
  sm: "text-money-sm",
  hero: "text-money-hero",
} as const;

function partClass(part: MoneyPart, size: keyof typeof sizeClass, currency: Currency) {
  if (part.type === "currency") {
    return cn(
      size === "hero"
        ? "mr-[0.15em] text-[0.5em] font-medium text-muted-foreground"
        : "font-normal",
      currency === "USD" && "text-fx",
    );
  }
  if (size === "hero" && (part.type === "decimal" || part.type === "fraction")) {
    return "text-[0.6em]";
  }
  if (size === "hero" && part.type === "literal") return "hidden";
  return undefined;
}

/**
 * Every amount on screen goes through here (design §3.3): locale order and separators from Intl,
 * U+2212 for minus, tabular digits, the symbol lighter than the number, and a spoken name for
 * screen readers ("menos 45,90 reais").
 */
export function Money({
  cents,
  currency,
  tone = "neutral",
  sign = "auto",
  size = "row",
  className,
}: {
  cents: number;
  currency: Currency;
  tone?: MoneyTone;
  sign?: MoneySign;
  size?: keyof typeof sizeClass;
  className?: string;
}) {
  const current = useLocale();
  const locale = isLocale(current) ? current : "pt-BR";
  const t = useTranslations("money");
  const amount = money(cents, currency);
  const name = formatMoneyName(amount, locale);
  const spoken =
    sign === "never" || cents === 0
      ? name
      : cents < 0
        ? t("negative", { amount: name })
        : sign === "always"
          ? t("positive", { amount: name })
          : name;
  return (
    <data
      value={toDecimalString(amount)}
      className={cn("whitespace-nowrap", sizeClass[size], toneClass[tone], className)}
    >
      <span className="sr-only">{spoken}</span>
      <span aria-hidden>
        {formatMoneyParts(amount, locale, sign).map((part, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: parts are positional and never reorder
          <span key={index} className={partClass(part, size, currency)}>
            {part.value}
          </span>
        ))}
      </span>
    </data>
  );
}
