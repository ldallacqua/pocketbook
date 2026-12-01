import { expect, test as setup } from "@playwright/test";
import { OWNER_PASSWORD, OWNER_STATE } from "./fixtures";

// First run (design §6.19): with no owner yet, every page leads to /welcome.
setup("creates the owner on first run", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/welcome$/);
  await expect(page.getByText("Passo 1 de 2")).toBeVisible();
  await page.getByRole("button", { name: "Começar" }).click();

  await page.getByLabel("Senha", { exact: true }).fill("curta");
  await page.getByLabel("Repita a senha").fill("curta");
  await page.getByRole("button", { name: "Criar senha e entrar" }).click();
  await expect(page.getByText("A senha precisa de pelo menos 12 caracteres.")).toBeVisible();

  await page.getByLabel("Senha", { exact: true }).fill(OWNER_PASSWORD);
  await page.getByLabel("Repita a senha").fill(`${OWNER_PASSWORD}!`);
  await page.getByRole("button", { name: "Criar senha e entrar" }).click();
  await expect(page.getByText("As duas senhas não batem. Tente de novo.")).toBeVisible();

  await page.getByLabel("Repita a senha").fill(OWNER_PASSWORD);
  await page.getByRole("button", { name: "Criar senha e entrar" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Seu caderninho" })).toBeVisible();

  // Sign-up is closed for good once the owner exists.
  await page.goto("/welcome");
  await expect(page).toHaveURL(/\/$/);
  const second = await page.request.post("/api/auth/sign-up/email", {
    data: { email: "someone@example.com", password: "another long password", name: "Someone" },
  });
  expect(second.ok()).toBe(false);

  await page.context().storageState({ path: OWNER_STATE });
});
