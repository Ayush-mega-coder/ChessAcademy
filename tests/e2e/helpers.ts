import { expect, type Page } from "@playwright/test";

export const square = (page: Page, board: string, sq: string) => page.locator(`#${board}-square-${sq}`);

export async function clickMove(page: Page, board: string, from: string, to: string) {
  await square(page, board, from).click();
  await square(page, board, to).click();
}

export async function dragMove(page: Page, board: string, from: string, to: string) {
  // Centre the whole board so both squares are on-screen and clear of the sticky header.
  await page.getByTestId(`${board}-container`).evaluate((e) => e.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(250); // let piece animations settle
  const a = (await square(page, board, from).boundingBox())!;
  const b = (await square(page, board, to).boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 6, a.y + a.height / 2 + 6, { steps: 3 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
  await page.mouse.up();
}

export const boardFen = (page: Page, board: string) => page.getByTestId(`${board}-container`).getAttribute("data-fen");

export async function expectFen(page: Page, board: string, fenPrefix: string) {
  await expect.poll(async () => (await boardFen(page, board))?.split(" ").slice(0, 2).join(" ")).toBe(fenPrefix);
}

/** Collects uncaught page errors and console errors (ignoring prefetch 404s). */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("Failed to load resource")) errors.push(m.text());
  });
  return errors;
}

/** Inline styles of a square including react-chessboard's inner overlay (where squareStyles land). */
export const squareStyle = (page: Page, board: string, sq: string) =>
  square(page, board, sq).evaluate((e) => [e, ...Array.from(e.querySelectorAll("div"))].map((d) => d.getAttribute("style") ?? "").join(";"));
