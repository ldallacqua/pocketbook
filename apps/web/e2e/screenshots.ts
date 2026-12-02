import { mkdirSync } from "node:fs";
import { type Page, test } from "@playwright/test";

// `pnpm screenshots`: every main screen at 390 and 1440 px, light and dark, with fictional data,
// for the design review. Written to artifacts/screenshots (git-ignored).
const OUT = "../../artifacts/screenshots";

/** A month with at least two weeks of the fictional data, whatever day it is today. */
const LIST = (() => {
  const day = new Date(Date.now() - 14 * 86_400_000);
  const month = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(day);
  return `/transactions?month=${month.slice(0, 7)}`;
})();

const SCREENS = [
  ["home", "/"],
  ["transactions", LIST],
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

/** Lets an opening layer or sheet finish its (reduced) fade, so it is not caught see-through. */
const settle = (page: Page) => page.waitForTimeout(400);

/** Waits until React has hydrated the shell and the page, so taps and `?add=` work. */
async function hydrated(page: Page) {
  await page.waitForFunction(() => {
    const ready = (element: Element | null | undefined) =>
      Boolean(element && Object.keys(element).some((key) => key.startsWith("__reactProps")));
    const content = document.querySelectorAll("main *");
    return ready(document.querySelector("nav button")) && ready(content[content.length - 1]);
  });
}

for (const size of SIZES) {
  for (const scheme of ["light", "dark"] as const) {
    test(`screens at ${size.name} ${scheme}`, async ({ browser }) => {
      mkdirSync(OUT, { recursive: true });
      // The phone size is a touch phone, so the quick-add sheet shows its keypad.
      const touch = size.width < 768;
      const context = await browser.newContext({
        viewport: size,
        isMobile: touch,
        hasTouch: touch,
        colorScheme: scheme,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      for (const [name, path] of SCREENS) {
        await page.goto(path);
        await capture(page, `${name}-${size.name}-${scheme}`);
      }

      // A transaction's detail: a layer over the list on phones, a panel beside it on desktop.
      await page.goto(LIST);
      await hydrated(page);
      await page.getByRole("main").locator("li a, tbody a").first().click();
      await page.getByRole("button", { name: "Excluir lançamento" }).waitFor();
      await settle(page);
      await capture(page, `transaction-detail-${size.name}-${scheme}`);

      // The quick-add sheet, filled from a recent.
      await page.goto(`${LIST}&add=expense`);
      await hydrated(page);
      const sheet = page.getByRole("dialog", { name: "Anotar" });
      await sheet.getByRole("button", { name: /^Delivery de pizza/ }).click();
      await settle(page);
      await capture(page, `quick-add-${size.name}-${scheme}`);
      await context.close();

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
