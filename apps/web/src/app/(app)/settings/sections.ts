import { Info, Languages, Palette, ShieldCheck } from "lucide-react";

export const SETTINGS_SECTIONS = [
  { key: "appearance", icon: Palette },
  { key: "language", icon: Languages },
  { key: "security", icon: ShieldCheck },
  { key: "about", icon: Info },
] as const;

export type SettingsSection = (typeof SETTINGS_SECTIONS)[number]["key"];

export function isSettingsSection(value: string): value is SettingsSection {
  return SETTINGS_SECTIONS.some((section) => section.key === value);
}
