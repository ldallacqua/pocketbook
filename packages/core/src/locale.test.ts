import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, isLocale, SUPPORTED_LOCALES } from "./locale";

describe("locale", () => {
  it("defaults to pt-BR, which is a supported locale", () => {
    expect(DEFAULT_LOCALE).toBe("pt-BR");
    expect(SUPPORTED_LOCALES).toContain(DEFAULT_LOCALE);
  });

  it("accepts only supported locale tags", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("pt-BR")).toBe(true);
    expect(isLocale("pt")).toBe(false);
    expect(isLocale("en-US")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});
