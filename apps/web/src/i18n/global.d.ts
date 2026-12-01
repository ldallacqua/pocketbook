import type { Locale } from "@pocketbook/core";
import type messages from "../../messages/pt-BR.json";

// Typed messages: a missing or misspelled key is a type error.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
