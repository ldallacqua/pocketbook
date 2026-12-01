import { expect, test } from "@playwright/test";

test("home shows where the money is, from the fictional data, in pt-BR", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page).toHaveTitle("Pocketbook");
  await expect(page.getByRole("heading", { name: "Onde está o seu dinheiro" })).toBeVisible();
  await expect(page.getByText("Reserva de emergência")).toBeVisible();
  // Money formatted at the edge: R$ with a no-break space, U+2212 for negatives.
  await expect(page.getByText(/^−R\$ [\d.]+,\d{2}$/).first()).toBeVisible();
});

test("navigation reaches every main area", async ({ page }, testInfo) => {
  await page.goto("/");
  const nav = page
    .getByRole("navigation", { name: "Navegação principal" })
    .filter({ visible: true });
  for (const [label, path] of [
    ["Lançamentos", "/transactions"],
    ["Plano", "/plan"],
    ["Aprender", "/learn"],
    ["Início", "/"],
  ] as const) {
    await nav.getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(new RegExp(`${path === "/" ? "/$" : path}`));
    await expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", "page");
  }
  if (testInfo.project.name === "desktop") {
    await nav.getByRole("link", { name: "Ajustes" }).click();
  } else {
    await page.getByRole("link", { name: "Ajustes" }).click();
  }
  await expect(page.getByRole("heading", { name: "Ajustes" })).toBeVisible();
});

test("language and theme change from Ajustes", async ({ page }) => {
  await page.goto("/settings/language");
  await page.getByRole("radio", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Language", level: 2 })).toBeVisible();
  await page.getByRole("radio", { name: "Português (Brasil)" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");

  await page.goto("/settings/appearance");
  await page.getByRole("radio", { name: "Escuro" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("radio", { name: "Claro" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("the motion lab loads and tabular figures line up", async ({ page }) => {
  await page.goto("/dev/motion");
  await expect(page.getByRole("heading", { name: "Laboratório de movimento" })).toBeVisible();
  await expect(page.getByTestId("tabular-result")).toHaveText("✓");
});

test("the app is installable: manifest and icons", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "Pocketbook", display: "standalone", start_url: "/" });
  for (const icon of manifest.icons as { src: string }[]) {
    const response = await request.get(icon.src);
    expect(response.headers()["content-type"]).toBe("image/png");
  }
});
