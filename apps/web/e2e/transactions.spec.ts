// Stage 3: quick add, the month list, the detail and undo, on a phone (WebKit, keypad and swipe)
// and on desktop (Chromium, typed amount, "N", the panel and right-click). Phone and desktop run
// at the same time on one database, so every entry a test writes has a description of its own.
import { expect, type Locator, type Page, type TestInfo, test } from "@playwright/test";

const phone = (info: TestInfo) => info.project.name === "phone";
/** Unique per project, repeat and retry: entries from an earlier attempt stay in the database. */
const tag = (info: TestInfo) => `${info.project.name} ${info.repeatEachIndex}.${info.retry}`;

/** The month (YYYY-MM) of the day `days` ago in São Paulo, where the fictional data lives. */
function monthAgo(days: number): string {
  const day = new Date(Date.now() - days * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" })
    .format(day)
    .slice(0, 7);
}

/**
 * Opens a page and waits until React has hydrated it: before that a tap on "+" does nothing, a
 * typed search is lost and a row link is a full page load instead of the detail over the list.
 * The shell hydrates before the page, so both are checked.
 */
async function open(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => {
    const hydrated = (element: Element | null | undefined) =>
      Boolean(element && Object.keys(element).some((key) => key.startsWith("__reactProps")));
    const content = document.querySelectorAll("main *");
    return (
      hydrated(document.querySelector('nav button[aria-label="Anotar despesa"]')) &&
      hydrated(content[content.length - 1])
    );
  });
}

/** Opens the quick-add sheet the way each device does it: "+" on the phone, "N" on desktop. */
async function openQuickAdd(page: Page, info: TestInfo): Promise<Locator> {
  if (phone(info)) {
    await page
      .getByRole("navigation", { name: "Navegação principal" })
      .getByRole("button", { name: "Anotar despesa" })
      .click();
  } else {
    await page.keyboard.press("n");
  }
  const sheet = page.getByRole("dialog", { name: "Anotar" });
  await expect(sheet).toBeVisible();
  return sheet;
}

/** Taps "Desfazer" on the toast that says `message` (several toasts can offer undo at once). */
async function undo(page: Page, message: string) {
  await page
    .getByRole("status")
    .filter({ hasText: message })
    .getByRole("button", { name: "Desfazer" })
    .click();
  await expect(page.getByText("Desfeito. Ficou como estava.")).toBeVisible();
}

/** Phones type on the keypad (cents first); desktop types in the amount field. */
async function enterAmount(page: Page, sheet: Locator, info: TestInfo, digits: string) {
  if (phone(info)) {
    const keypad = sheet.getByRole("group", { name: "Teclado numérico" });
    for (const digit of digits)
      await keypad.getByRole("button", { name: digit, exact: true }).click();
  } else {
    await page.keyboard.type(`${digits.slice(0, -2) || "0"},${digits.slice(-2)}`);
  }
}

/** Quick add an expense in "Mercado" and wait for the list to show it. */
async function addExpense(page: Page, info: TestInfo, description: string, digits: string) {
  await open(page, "/transactions");
  const sheet = await openQuickAdd(page, info);
  await enterAmount(page, sheet, info, digits);
  await sheet.getByRole("button", { name: "Mercado", exact: true }).click();
  await sheet.getByLabel("Descrição (opcional)").fill(description);
  await sheet.getByRole("button", { name: "Anotar despesa" }).click();
  await expect(sheet).toBeHidden();
  await expect(rowLink(page, description)).toBeVisible();
}

const rowLink = (page: Page, description: string) =>
  page.getByRole("main").getByRole("link", { name: new RegExp(description) });

test("quick add saves at once, says where it went, and undoes", async ({ page }, info) => {
  const description = `Pão de queijo ${tag(info)}`;
  await open(page, "/transactions");
  const sheet = await openQuickAdd(page, info);

  // Nothing to save yet: the sheet says so, kindly, and stays open.
  await sheet.getByRole("button", { name: "Anotar despesa" }).click();
  await expect(sheet.getByText("Nem o cafezinho sai de graça.", { exact: false })).toBeVisible();

  await enterAmount(page, sheet, info, "1234");
  await sheet.getByRole("button", { name: "Mercado", exact: true }).click();
  await sheet.getByLabel("Descrição (opcional)").fill(description);
  // Enter in a field saves, on any device.
  await sheet.getByLabel("Descrição (opcional)").press("Enter");

  await expect(sheet).toBeHidden();
  await expect(page.getByText("Anotado! −R$ 12,34 em Mercado")).toBeVisible();
  await expect(rowLink(page, description)).toBeVisible();

  await undo(page, "Anotado!");
  await expect(rowLink(page, description)).toHaveCount(0);
});

test("a recent fills the sheet, so a repeat takes three taps", async ({ page }, info) => {
  await open(page, "/transactions");
  const sheet = await openQuickAdd(page, info);
  await sheet.getByRole("button", { name: /^Café da padaria/ }).click();
  await expect(sheet.getByRole("button", { name: "Restaurantes e delivery" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  if (phone(info)) {
    await expect(sheet.getByRole("button", { name: /^Valor: menos 7,50/ })).toBeVisible();
  } else {
    await expect(sheet.getByRole("textbox", { name: /Valor/ })).toHaveValue("7,50");
  }
  await sheet.getByRole("button", { name: "Anotar despesa" }).click();
  await expect(page.getByText("Anotado! −R$ 7,50 em Restaurantes e delivery")).toBeVisible();
  // Leave the fictional data as it was for the other tests.
  await undo(page, "Anotado!");
});

test("a transfer starts from the + menu or a link", async ({ page }, info) => {
  const sheet = page.getByRole("dialog", { name: "Anotar" });
  if (phone(info)) {
    // Holding "+" offers the other kinds of entry.
    await open(page, "/transactions");
    const add = page.getByRole("navigation").getByRole("button", { name: "Anotar despesa" });
    const box = await add.boundingBox();
    if (!box) throw new Error("the + button is not on screen");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(600);
    await page.mouse.up();
    await page.getByRole("menuitem", { name: "Transferência" }).click();
  } else {
    await open(page, "/transactions?add=transfer");
  }
  await expect(sheet.getByRole("radio", { name: "Transferência" })).toBeChecked();
  await enterAmount(page, sheet, info, "5000");
  await sheet.getByRole("button", { name: "Anotar transferência" }).click();
  await expect(page.getByText(/^Anotado! R\$\s50,00 de .+ para .+$/)).toBeVisible();
  await undo(page, "Anotado!");
});

test("search, filters and months narrow the list", async ({ page }) => {
  // Farmácia: 3 days ago, debit on "Conta corrente", not yet categorized.
  const month = monthAgo(3);
  await open(page, `/transactions?month=${month}`);
  const farmacia = rowLink(page, "Farmácia");
  await expect(farmacia).toBeVisible();
  // Each filter change is a navigation that starts a fresh view: wait for it before the next.
  const clearFilters = async () => {
    await page.getByRole("button", { name: "Limpar filtros" }).click();
    // The current month is the default and leaves the URL.
    await expect(page).toHaveURL(new RegExp(`/transactions(\\?month=${month})?$`));
  };

  // Search finds by amount too.
  await page.getByRole("searchbox", { name: "Buscar lançamentos" }).fill("67,80");
  await expect(page).toHaveURL(/q=67%2C80/);
  await expect(farmacia).toBeVisible();
  await expect(rowLink(page, "Mercado da esquina")).toHaveCount(0);
  await clearFilters();
  await expect(rowLink(page, "Mercado da esquina").first()).toBeVisible();

  // The uncategorized chip shows what still needs a category.
  await page.getByRole("button", { name: /^A classificar/ }).click();
  await expect(farmacia).toBeVisible();
  await expect(rowLink(page, "Mercado da esquina")).toHaveCount(0);
  await clearFilters();

  // Kind and account menus.
  await page.getByRole("button", { name: "Tipo", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "Despesa" }).click();
  await expect(page).toHaveURL(/kind=expense/);
  await expect(farmacia).toBeVisible();
  await expect(rowLink(page, "Reembolso da passagem")).toHaveCount(0);
  await clearFilters();

  await page.getByRole("button", { name: "Conta", exact: true }).click();
  await page.getByRole("menuitemradio", { name: "Conta corrente" }).click();
  await expect(page).toHaveURL(/account=/);
  await expect(farmacia).toBeVisible();
  await expect(rowLink(page, "Mercado da esquina")).toHaveCount(0);

  // The arrows move one month at a time.
  await page.getByRole("link", { name: "Mês anterior" }).click();
  await expect(page).not.toHaveURL(new RegExp(`month=${month}`));
  await expect(page).toHaveURL(/month=\d{4}-\d{2}/);
});

test("the detail changes the category, edits, deletes and undoes", async ({ page }, info) => {
  const description = `Feira ${tag(info)}`;
  const renamed = `Feira do sábado ${tag(info)}`;
  await addExpense(page, info, description, "3990");

  await rowLink(page, description).click();
  await expect(page).toHaveURL(/\/transactions\/[0-9a-f-]{36}/);
  await expect(page.getByRole("heading", { name: description })).toBeVisible();
  await expect(page.getByText(/^Anotado por você em/)).toBeVisible();

  // One tap on the category opens the picker; the change applies at once.
  await page.getByRole("button", { name: "Mercado", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Categoria" })
    .getByRole("button", { name: "Transporte" })
    .click();
  await expect(page.getByText("Categoria trocada para Transporte.")).toBeVisible();

  await page.getByRole("button", { name: "Editar", exact: true }).click();
  await page.getByLabel("Descrição", { exact: true }).fill(renamed);
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText("Alterações salvas.")).toBeVisible();
  await expect(page.getByRole("heading", { name: renamed })).toBeVisible();

  await page.getByRole("button", { name: "Excluir lançamento" }).click();
  await expect(page).toHaveURL(/\/transactions(\?|$)/);
  await expect(page.getByText("Lançamento excluído.")).toBeVisible();
  await expect(rowLink(page, renamed)).toHaveCount(0);
  await undo(page, "Lançamento excluído.");
  await expect(rowLink(page, renamed)).toBeVisible();
});

test("phone: a long swipe left deletes the row, with undo", async ({ page }, info) => {
  test.skip(!phone(info), "swipe is the phone gesture; desktop has right-click");
  const description = `Sorvete ${tag(info)}`;
  await addExpense(page, info, description, "1800");

  const box = await rowLink(page, description).boundingBox();
  if (!box) throw new Error("the row is not on screen");
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 16, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, y, { steps: 4 });
  await page.mouse.move(box.x + 8, y, { steps: 6 });
  await page.mouse.up();

  await expect(page.getByText("Lançamento excluído.")).toBeVisible();
  await expect(rowLink(page, description)).toHaveCount(0);
  await undo(page, "Lançamento excluído.");
  await expect(rowLink(page, description)).toBeVisible();
});

test("desktop: right-click and the … menu hold the row actions", async ({ page }, info) => {
  test.skip(phone(info), "right-click and hover menus are for a mouse");
  const description = `Livraria ${tag(info)}`;
  await addExpense(page, info, description, "5490");

  await page.getByRole("button", { name: `Ações de ${description}` }).click();
  await page.getByRole("menuitem", { name: "Editar" }).click();
  await expect(page.getByRole("button", { name: "Salvar alterações" })).toBeVisible();
  await page.getByRole("button", { name: "Cancelar" }).click();

  await rowLink(page, description).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Excluir" }).click();
  await expect(page.getByText("Lançamento excluído.")).toBeVisible();
  await expect(rowLink(page, description)).toHaveCount(0);
  await undo(page, "Lançamento excluído.");
  await expect(rowLink(page, description)).toBeVisible();
});

test("phone: the detail grows out of its row and shrinks back into it (M3)", async ({
  page,
}, info) => {
  test.skip(!phone(info), "desktop opens the detail as a side panel");
  await open(page, `/transactions?month=${monthAgo(3)}`);
  const row = rowLink(page, "Farmácia");
  const rowHeight = (await row.boundingBox())?.height ?? 0;

  // Sample the height of the detail's background box on every frame.
  const sample = () =>
    page.evaluate(() => {
      const frames: number[] = [];
      (window as unknown as { frames_: number[] }).frames_ = frames;
      const start = performance.now();
      const tick = () => {
        const box = document.querySelector("[aria-modal=true]")?.firstElementChild;
        if (box) frames.push(box.getBoundingClientRect().height);
        if (performance.now() - start < 1_200) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  const frames = async () => {
    await page.waitForTimeout(1_300);
    return page.evaluate(() => (window as unknown as { frames_: number[] }).frames_);
  };
  const full = page.viewportSize()?.height ?? 0;
  const between = (heights: number[]) =>
    heights.some((height) => height > rowHeight + 10 && height < full - 10);

  await sample();
  await row.click();
  expect(between(await frames()), "the box grows from the row").toBe(true);

  // Closing keeps the leaving detail on screen while it shrinks (KeepRouteWhileLeaving).
  await sample();
  await page.getByRole("button", { name: "Voltar", exact: true }).click();
  expect(between(await frames()), "the box shrinks back into the row").toBe(true);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("desktop: rows swap the side panel, and Escape returns to the list", async ({
  page,
}, info) => {
  test.skip(phone(info), "the side panel is the desktop layout");
  const list = `/transactions?month=${monthAgo(3)}`;
  await open(page, list);
  await rowLink(page, "Farmácia").click();
  await expect(page.getByRole("heading", { name: "Farmácia" })).toBeVisible();
  // While the panel is open the account column steps aside for the descriptions.
  await expect(page.getByRole("columnheader", { name: "Conta" })).toHaveCount(0);

  await rowLink(page, "Mercado da esquina").first().click();
  await expect(page.getByRole("heading", { name: "Mercado da esquina" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(new RegExp(`/transactions\\?month=${monthAgo(3)}$`));
  await expect(page.getByRole("columnheader", { name: "Conta" })).toBeVisible();
});
