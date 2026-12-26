import { expect, test } from "@playwright/test";

// from, to: within one layout, and across layouts
const CLICKS = [
  ["/", "/workforce"],
  ["/whitepaper", "/product"],
  ["/workforce", "/legal"],
  ["/legal", "/whitepaper"],
  ["/workforce/capabilities/marketing", "/workforce/capabilities/sales-crm"],
];

for (const width of [1440, 390]) {
  for (const [from, to] of CLICKS) {
    test(`a link at the bottom of ${from} opens ${to} at the top, ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 850 });
      await page.goto(from);
      await page.waitForLoadState("load");
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
      // the smooth scroll is still gliding when the link is clicked; the pause lets the browser's own wheel movement land first
      await page.mouse.move(200, 400);
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(400);
      await page.locator(`a[href="${to}"]`).last().evaluate((a: HTMLElement) => a.click());
      await page.waitForURL(`**${to}`);
      await page.waitForTimeout(1500);
      expect(await page.evaluate(() => scrollY)).toBeLessThan(5);
    });
  }
}
