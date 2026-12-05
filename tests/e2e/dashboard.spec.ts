import { expect, test } from "@playwright/test";
import { clickMove } from "./helpers";

test("progress flows into dashboard, learning paths and can be reset", async ({ page }) => {
  await page.goto("/puzzles");
  await clickMove(page, "puzzle", "d1", "d8"); // clean solve of p001
  await expect(page.getByTestId("puzzle-result")).toContainText("+");

  await page.goto("/dashboard");
  await expect(page.getByTestId("stat-puzzles-solved")).toContainText("Puzzles solved1");
  await expect(page.getByTestId("stat-current-streak")).toContainText("1 day");
  await expect(page.getByTestId("stat-puzzle-rating")).not.toContainText("1200");
  await expect(page.locator('[data-unlocked="true"]')).toHaveCount(1);

  await page.goto("/learn");
  await expect(page.locator("#beginner")).toContainText("Path progress");

  await page.goto("/dashboard");
  await page.getByTestId("reset").click();
  await page.getByTestId("confirm-reset").click();
  await expect(page.getByTestId("stat-puzzles-solved")).toContainText("Puzzles solved0");
  await expect(page.getByTestId("stat-puzzle-rating")).toContainText("1200");
});
