import { mkdirSync } from "node:fs";
import { type Page, test } from "@playwright/test";

// `pnpm screenshots`: every main screen at 390 and 1440 px, light and dark, with fictional data,
// for the design review. Written to artifacts/screenshots (git-ignored).
const OUT = "../../artifacts/screenshots";
const SCREENS = [
  ["home", "/"],
  ["transactions", "/transactions"],
  ["plan", "/plan"],
  ["learn", "/learn"],
  ["settings", "/settings"],
  ["settings-appearance", "/settings/appearance"],
  ["settings-security", "/settings/security"],
  ["settings-about", "/settings/about"],
  ["motion-lab", "/dev/motion"],
] as const;
const SIZES = [
  { name: "390", width: 390, height: 844 },
  { name: "1440", width: 1440, height: 900 },
] as const;

/**
 * What the screen shows (fixed navigation where it really sits) and, for longer pages, the whole
 * page as "-full" (where fixed bars land mid-page, an artifact of full-page capture).
 */
async function capture(page: Page, file: string) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/${file}.png` });
  const tall = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight,
  );
  if (tall) await page.screenshot({ path: `${OUT}/${file}-full.png`, fullPage: true });
}

for (const size of SIZES) {
  for (const scheme of ["light", "dark"] as const) {
    test(`screens at ${size.name} ${scheme}`, async ({ page, browser }) => {
      mkdirSync(OUT, { recursive: true });
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      for (const [name, path] of SCREENS) {
        await page.goto(path);
        await capture(page, `${name}-${size.name}-${scheme}`);
      }
      // The login screen. Contexts made in a test inherit its options, session included, so the
      // guest gets an explicitly empty one.
      const guest = await browser.newContext({
        viewport: size,
        colorScheme: scheme,
        reducedMotion: "reduce",
        storageState: { cookies: [], origins: [] },
      });
      const login = await guest.newPage();
      await login.goto("/login");
      await capture(login, `login-${size.name}-${scheme}`);
      await guest.close();
    });
  }
}
