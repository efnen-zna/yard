import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", {
      name: "Service two split AC units",
      exact: true,
    }),
  ).toBeVisible();
});

test("category, city, search, empty state and clear work together", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Cleaning", exact: true }).click();
  const list = page.getByRole("listitem");
  await expect(list).toHaveCount(2);
  await page.getByLabel("Filter by city").selectOption("Dubai");
  await expect(list).toHaveCount(1);
  await expect(list).toContainText("Clean sofa");
  await page.getByRole("searchbox").fill("not a real request");
  await expect(page.getByText("No matching requests")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("Service two split AC units")).toBeVisible();
  await page.getByLabel("Sort requests").selectOption("Budget: high to low");
  await expect(list.first()).toContainText("AED 2,600");
});

test("compare quotes, dismiss with Escape and persist bookmarks", async ({
  page,
}) => {
  const name = "Service two split AC units";
  const opener = page.getByRole("button", { name, exact: true });
  await opener.click();
  const modal = page.getByRole("dialog");
  await expect(modal).toContainText("AED 70 under budget");
  await expect(modal).toContainText("AED 10 over budget");
  await modal.getByRole("button", { name: "Save " + name }).click();
  await page.keyboard.press("Escape");
  await expect(modal).toHaveCount(0);
  await expect(opener).toBeFocused();
  await page.reload();
  await page.getByRole("button", { name: "Saved 1" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(1);
  await page.getByRole("button", { name: "Unsave " + name }).click();
  await expect(page.getByText("No saved requests yet")).toBeVisible();
});

test("on mobile: reject an invalid budget, correct it, post, refresh and filter", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "Post a request" }).click();
  const dialog = page.getByRole("dialog");
  const title = "Install a reading light";
  await dialog.getByLabel("Request title").fill(title);
  await dialog.getByLabel("Category").selectOption("Electrical");
  await dialog.getByLabel("City").fill("Dubai");
  await dialog.getByLabel("Budget").fill("-250");
  await dialog.getByRole("button", { name: "Post request" }).click();
  await expect(dialog.getByText(/up to 2 decimals/)).toBeVisible();
  await expect(dialog.getByLabel("Request title")).toHaveValue(title);
  await dialog.getByLabel("Budget").fill("250.25");
  await dialog.getByRole("button", { name: "Post request" }).click();
  await expect(page.getByText("Request posted successfully.")).toBeVisible();
  await expect(page.getByRole("listitem").first()).toContainText(title);
  await page.reload();
  await page
    .getByRole("combobox", { name: "Filter by category" })
    .selectOption("Electrical");
  const row = page.getByRole("listitem").filter({ hasText: title });
  await expect(row).toContainText("AED 250.25");
  await expect(row).toContainText("0 quotes");
  await row.getByText(title).click();
  await expect(dialog).toContainText("hasn’t received any quotes");
});

test("network failures can be retried without losing the board", async ({
  page,
}) => {
  await page.route(
    "**/api/requests*",
    (route) => route.fulfill({ status: 503 }),
    { times: 1 },
  );
  await page.getByRole("button", { name: "Cleaning", exact: true }).click();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(2);
});

test("no horizontal scrolling from small phone to laptop", async ({ page }) => {
  for (const width of [
    320, 360, 390, 440, 460, 700, 768, 912, 1024, 1111, 1241, 1366, 1440,
  ]) {
    await page.setViewportSize({ width, height: 800 });
    await page.getByLabel("Sort requests").selectOption("Budget: high to low");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});

test("check common accessibility rules on board and request form", async ({
  page,
}) => {
  for (const state of ["board", "form"]) {
    if (state === "form")
      await page.getByRole("button", { name: "Post a request" }).click();
    await page.waitForTimeout(300);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(
      results.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    ).toEqual([]);
  }
});
