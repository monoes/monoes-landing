import { expect, test } from "@playwright/test";

const AP = "/workforce/capabilities/finance-accounting/ap-automation";

test.describe("worker pages", () => {
  // the words and buttons must work without the 3D scene
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the catalog links every department and worker, and search finds one", async ({ page }) => {
    await page.goto("/workforce/capabilities");
    await expect(page.locator(".wk-floor article")).toHaveCount(23);
    await expect(page.locator(".wk-floor li a")).toHaveCount(136);
    await page.getByRole("searchbox").fill("ap automation");
    await page.locator(".wk-hits").getByRole("link", { name: /AP Automation Agent/ }).click();
    await expect(page).toHaveURL(AP);
  });

  test("the example case waits for the visitor's decision", async ({ page }) => {
    await page.goto(AP);
    const slip = page.locator(".wk-slip");
    await slip.locator(".wk-ticks button").nth(3).click();
    await slip.locator(".wk-answers button").nth(1).click();
    await expect(slip.locator(".wk-log")).toContainText("corrected invoice");
    await slip.locator(".wk-ticks button").nth(3).click();
    await slip.locator(".wk-answers button").first().click();
    await expect(slip.locator(".wk-log")).toContainText("Approved");
  });

  test("the calculator multiplies the visitor's own numbers", async ({ page }) => {
    await page.goto(AP);
    const out = page.locator(".wk-calc-out");
    await expect(out).toContainText("90 hours");
    await expect(out).toContainText("$43,200");
    await page.getByRole("slider", { name: "Hands-on minutes for each" }).fill("18");
    await expect(out).toContainText("180 hours");
  });

  test("requesting a worker opens the request page with it already chosen", async ({ page }) => {
    await page.goto(AP);
    await page.locator(".wk-hero").getByRole("link", { name: /Request this worker/ }).click();
    await expect(page).toHaveURL(/\/workforce\/request\?worker=AP/);
    await expect(page.getByRole("button", { name: /AP Automation Agent/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("link", { name: /Email us this list/ })).toHaveAttribute("href", /AP%20Automation%20Agent/);
  });

  test("an unknown worker is a 404", async ({ page }) => {
    expect((await page.goto("/workforce/capabilities/finance-accounting/nobody"))?.status()).toBe(404);
  });

  for (const [width, height] of [[390, 844], [844, 390], [820, 1180], [1920, 1080]] as const) {
    test(`nothing sticks out sideways at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const path of ["/workforce/capabilities", "/workforce/capabilities/finance-accounting", AP, "/workforce/request"]) {
        await page.goto(path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
      }
    });
  }
});
