import { expect, test } from "@playwright/test";

const PAGES = ["/product", "/projects/monomind", "/projects/mono-agent", "/whitepaper", "/workforce", "/workforce/how-it-works", "/about", "/security", "/changelog", "/compare", "/guides", "/blog"];

for (const path of PAGES) {
  test(`${path} loads cleanly and fits a phone`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("the product page shows Monomind and Mono Agent only", async ({ page }) => {
  await page.goto("/product");
  await expect(page.locator("#projects article h2")).toHaveText(["Monomind", "Mono Agent"]);
  await expect(page.locator("body")).not.toContainText(/MonoClip|MonoTask/);
});

test("every figure in the white paper links to a listed source, and every source is used", async ({ page }) => {
  await page.goto("/whitepaper");
  const refs = await page.locator("a.wp-ref").evaluateAll((els) => els.map((a) => a.getAttribute("href")!.slice(1)));
  const sources = await page.locator(".wp-sources > li").evaluateAll((els) => els.map((li) => li.id));
  expect(new Set(refs)).toEqual(new Set(sources));
});

test("the white paper is all show: no controls that do nothing", async ({ page }) => {
  await page.goto("/whitepaper");
  await expect(page.locator("main input, main select")).toHaveCount(0);
  await expect(page.locator(".wp-depts a")).toHaveCount(23);
  const loop = page.locator(".wp-loop");
  await loop.scrollIntoViewIfNeeded();
  await expect(loop).toHaveAttribute("data-play", "run");
});

test("the product demos play by themselves", async ({ page }) => {
  await page.goto("/projects/monomind");
  await page.locator(".st-demo").scrollIntoViewIfNeeded();
  await expect(page.locator(".st-demo button")).toHaveCount(0);
  await expect(page.locator(".st-demo")).toContainText("Sprint complete", { timeout: 15_000 });
});

test("no page talks AI down", async ({ request }) => {
  const doubts = /not always|when not to hire|no published client|the honest part|because we would be guessing|worth automating/i;
  for (const path of [...PAGES, "/", "/workforce/capabilities", "/workforce/capabilities/finance-accounting", "/workforce/capabilities/finance-accounting/ap-automation"]) {
    expect(await (await request.get(path)).text(), path).not.toMatch(doubts);
  }
});
