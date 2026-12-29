import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 384, height: 780 }, hasTouch: true });

test("phone menu closes when a bottom tab is tapped", async ({ page }) => {
  await page.goto("/play");
  const toggle = page.getByRole("button", { name: "Toggle menu" });
  const tabs = page.getByRole("navigation", { name: "Main sections" });
  const item = page.getByRole("link", { name: "Learning paths", exact: true }).and(page.locator("header a"));

  await toggle.tap();
  await expect(item).toBeVisible();
  // The tab for the page you are already on.
  await tabs.getByRole("link", { name: "Play" }).tap();
  await expect(item).toBeHidden();

  // Tabs for other pages.
  for (const [name, url] of [["Learn", /\/learn$/], ["Progress", /\/dashboard$/]] as const) {
    await toggle.tap();
    await expect(item).toBeVisible();
    await tabs.getByRole("link", { name }).tap();
    await expect(page).toHaveURL(url);
    await expect(item).toBeHidden();
  }

  // The back button.
  await toggle.tap();
  await expect(item).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(item).toBeHidden();

  // The button itself still opens and closes it.
  await toggle.tap();
  await expect(item).toBeVisible();
  await toggle.tap();
  await expect(item).toBeHidden();
});

test("the last phone menu item is not hidden behind the bottom tabs", async ({ page }) => {
  await page.goto("/play");
  await page.getByRole("button", { name: "Toggle menu" }).tap();
  const last = page.locator("header a").last();
  await last.scrollIntoViewIfNeeded();
  await last.evaluate((el) => {
    const box = el.closest(".overflow-y-auto");
    if (box) box.scrollTop = box.scrollHeight;
  });
  const bar = await page.getByRole("navigation", { name: "Main sections" }).boundingBox();
  await expect.poll(async () => {
    const b = await last.boundingBox();
    return b!.y + b!.height;
  }).toBeLessThanOrEqual(bar!.y);
});
