import { test, expect } from "@playwright/test";

test.describe("homepage", () => {
  test("hero headline renders in the server HTML without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("staffed");
    await context.close();
  });

  test("both CTAs are present and route correctly", async ({ page }) => {
    await page.goto("/");

    const hireCta = page.getByRole("link", { name: /hire your ai team/i, includeHidden: true }).first();
    await expect(hireCta).toHaveAttribute("href", "#hire");
    const selfHostCta = page.getByRole("link", { name: /run it yourself, free/i, includeHidden: true }).first();
    await expect(selfHostCta).toHaveAttribute("href", "/product#projects");
    await expect(page.locator("#hire")).toHaveCount(1);
  });

  test("no horizontal scroll on a mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
  });

  test("respects prefers-reduced-motion with a still crew and no pinned scenes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".hero-poster")).toBeVisible();
    await expect.poll(() => page.locator(".hero-poster").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator(".hero-canvas")).toHaveCount(0);
    await expect(page.locator(".trace-track .step.active")).toHaveCount(5);
    await expect(page.locator(".trace-poster")).toBeVisible();
    await expect(page.locator(".trace-canvas")).toHaveCount(0);
  });

  test("a device that asks for less motion can still play the plan", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Play the animation" }).click();
    const trace = page.locator(".trace");
    await expect(trace).toHaveAttribute("data-ready", "");
    await expect(page.locator(".trace-still")).toHaveCount(0);
    await expect.poll(() => trace.evaluate((e) => Math.round(e.getBoundingClientRect().top))).toBe(0);
    await page.mouse.wheel(0, 2200);
    await expect(trace).toHaveAttribute("data-phase", "steps");
    await expect(page.locator(".trace-track .step.current h3")).toBeVisible();
  });

  test("the sunrise crew loads", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && /THREE|sunrise/.test(m.text())) errors.push(m.text());
    });
    await page.goto("/");
    await expect(page.locator(".hero[data-ready] .hero-canvas")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("the hero text clears the header and fits every screen", async ({ page }) => {
    // layout only: without the model there is no 3D to render, and the text sits in the same place
    await page.route("**/models/*.glb", (route) => route.abort());
    await page.goto("/");
    // measure where the text ends up, not where it is while it rises into place
    await page.locator(".hero-copy").evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
    for (const [width, height] of [[1290, 670], [1920, 1080], [820, 1180], [390, 844], [320, 568], [844, 390]]) {
      await page.setViewportSize({ width, height });
      const header = (await page.locator("header").first().boundingBox())!;
      const title = (await page.locator("#hero-title").boundingBox())!;
      const buttons = (await page.locator(".hero-copy .hero-ctas").boundingBox())!;
      expect(title.y, `${width}x${height}`).toBeGreaterThanOrEqual(header.y + header.height - 4);
      expect(buttons.y + buttons.height, `${width}x${height}`).toBeLessThanOrEqual(height);
    }
  });

  test("the roster reports the catalog size", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2, name: /23 departments\. 136 named workers\./, includeHidden: true })).toBeAttached();
  });

  test("the process switcher defaults to sales follow-up and swaps the flow", async ({ page }) => {
    await page.goto("/");
    const tabs = page.getByRole("tab", { includeHidden: true });
    await expect(tabs).toHaveCount(5);
    await expect(page.getByRole("tab", { name: "Sales follow-up", includeHidden: true })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#trace-title")).toContainText("A new lead comes in.");
    await page.locator("#trace-tab-support").dispatchEvent("click");
    await expect(page.locator("#trace-title")).toContainText("A ticket arrives.");
    await expect(page.locator(".trace-track .step")).toHaveCount(5);
  });

  test("the 3D plan loads near the viewport and scroll drives its phases", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && /THREE|paper plan/.test(m.text())) errors.push(m.text());
    });
    await page.goto("/");
    const trace = page.locator(".trace");
    const scrollTo = (p: number) =>
      page.evaluate((p) => {
        const el = document.querySelector<HTMLElement>(".trace")!;
        window.scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * p, behavior: "instant" });
      }, p);
    await expect(page.locator(".trace-canvas")).toHaveCount(0);
    await scrollTo(0.02);
    await expect(trace).toHaveAttribute("data-ready", "");
    await expect(trace).toHaveAttribute("data-phase", "plan");
    await scrollTo(0.7);
    await expect(trace).toHaveAttribute("data-phase", "steps");
    await expect(page.locator(".trace-track .step.current h3")).toHaveText("Approve");
    await page.getByRole("button", { name: "Enrich" }).click();
    await expect(page.locator(".trace-track .step.current h3")).toHaveText("Enrich");
    await scrollTo(1);
    await expect(trace).toHaveAttribute("data-phase", "done");
    expect(errors).toEqual([]);
  });

  test("without WebGL the process is a readable static section", async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith("webgl") ? null : (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
    });
    await page.goto("/");
    await expect(page.locator(".trace")).toHaveAttribute("data-static", "webgl");
    await expect(page.locator(".trace-poster")).toBeVisible();
    for (const step of await page.locator(".trace-track .step").all()) await expect(step).toBeVisible();
  });
});

test.describe("the 3D plan on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const open = async (page: import("@playwright/test").Page) => {
    await page.goto("/");
    await page.evaluate(() => {
      const t = document.querySelector<HTMLElement>(".trace")!;
      window.scrollTo({ top: t.offsetTop + (t.offsetHeight - innerHeight) * 0.5, behavior: "instant" });
    });
  };

  test("comes back after the phone takes its graphics memory", async ({ page }) => {
    await open(page);
    const trace = page.locator(".trace");
    await expect(trace).toHaveAttribute("data-ready", "");
    await page.locator(".trace-canvas").evaluate((c: HTMLCanvasElement) => {
      c.dataset.old = "";
      c.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext();
    });
    await expect(page.locator(".trace-canvas:not([data-old])")).toBeVisible();
    await expect(trace).toHaveAttribute("data-ready", "");
    await expect(trace).toHaveAttribute("data-phase", "steps");
  });

  test("shows the readable version when the model cannot load", async ({ page }) => {
    await page.route("**/paper-plan.glb", (r) => r.abort());
    await open(page);
    await expect(page.locator(".trace")).toHaveAttribute("data-static", "failed");
    await expect(page.getByRole("button", { name: "Try the live 3D" })).toBeVisible();
    await expect(page.locator(".trace-still small")).toContainText("Reason:");
    await expect(page.locator(".trace-poster")).toBeVisible();
    await expect(page.locator(".trace-canvas")).toHaveCount(0);
  });
});

test("without JavaScript every step is readable", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/");
  for (const step of await page.locator(".trace-track .step").all()) await expect(step).toBeVisible();
  await context.close();
});

for (const [name, width, height] of [["upright", 390, 844], ["small", 320, 568], ["sideways", 844, 390]] as const) {
  test(`step text fits a phone held ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.waitForLoadState("load");
    await page.evaluate(() => {
      const t = document.querySelector<HTMLElement>(".trace")!;
      // the approval step carries the most: name, text and tag
      window.scrollTo({ top: t.offsetTop + (t.offsetHeight - innerHeight) * 0.72, behavior: "instant" });
    });
    const step = page.locator(".trace .step.current > div");
    await expect(step.locator(".gate-tag")).toBeVisible();
    await expect
      .poll(async () => {
        const [text, tabs, rail] = await Promise.all([step, page.locator(".trace-tabs"), page.locator(".trace-rail")].map((l) => l.boundingBox()));
        return !!text && !!tabs && !!rail && text.y >= tabs.y + tabs.height && text.y + text.height <= rail.y && rail.y + rail.height <= height;
      })
      .toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
