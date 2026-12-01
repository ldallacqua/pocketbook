import { expect, test } from "@playwright/test";
import { OWNER_PASSWORD } from "./fixtures";

// Sign-in is rate limited per address (5 per 30 s), so these run once, in order, on desktop.
test.describe.configure({ mode: "serial" });
test.use({ storageState: { cookies: [], origins: [] } });
test.skip(({ browserName }) => browserName !== "chromium", "rate limit is shared; desktop only");

test("without a session, pages lead to the login", async ({ page }) => {
  await page.goto("/transactions");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Que bom te ver" })).toBeVisible();
});

test("a wrong password says so, calmly", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Senha", { exact: true }).fill("not the password");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("Senha incorreta. Tente de novo.")).toBeVisible();
});

test("password sign-in, a passkey, sign-out and passkey sign-in", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Senha", { exact: true }).fill(OWNER_PASSWORD);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Seu caderninho" })).toBeVisible();

  // A virtual authenticator stands in for Face ID.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });

  await page.goto("/settings/security");
  await page.getByRole("button", { name: "Adicionar passkey" }).click();
  await expect(page.getByText("Passkey adicionada.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Remover" })).toBeVisible();

  await page.getByRole("button", { name: "Sair deste aparelho" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("button", { name: "Entrar com passkey" }).click();
  await expect(page.getByRole("heading", { name: "Seu caderninho" })).toBeVisible();
});

test("too many attempts pause sign-in with a countdown", async ({ page }) => {
  await page.goto("/login");
  const field = page.getByLabel("Senha", { exact: true });
  const submit = page.getByRole("button", { name: "Entrar", exact: true });
  const paused = page.getByText(/Muitas tentativas\. Tente de novo em \d+ segundos?\./);
  for (let attempt = 0; attempt < 6 && !(await paused.isVisible()); attempt++) {
    await field.fill(`wrong ${attempt}`);
    await submit.click();
    await expect(page.getByText("Senha incorreta. Tente de novo.").or(paused)).toBeVisible();
  }
  await expect(paused).toBeVisible();
  await expect(submit).toBeDisabled();
});
