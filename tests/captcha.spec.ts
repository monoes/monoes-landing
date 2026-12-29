import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { emailSend } from "../src/lib/db/schema";
import { sha256Base64Url } from "../src/lib/community/hash-token";
import { signUp, withDb } from "./helpers/oauth-api";

const emailsTo = async (email: string) => {
  const hash = await sha256Base64Url(email);
  return withDb(async (db) => (await db.select().from(emailSend).where(eq(emailSend.recipientHash, hash))).length);
};

test("registration and password reset are refused without the captcha, however the address is written", async ({ baseURL }) => {
  const account = await signUp(baseURL!);
  const body = { email: account.email, password: "TestPass1234", name: "bot" };
  for (const path of [
    "/api/auth/sign-up/email",
    "/api/auth/sign-up/email/",
    "/api/auth//sign-up/email",
    "/api/auth/sign-up%2Femail",
    "/api/auth/sign%2Dup/email",
    "/api/auth/request-password-reset",
    "/api/auth/request-password-reset/",
    "/api/auth/request%2Dpassword-reset",
  ]) {
    const res = await fetch(baseURL + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: new URL(baseURL!).origin },
      body: JSON.stringify(path.includes("sign") ? { ...body, email: `bot${Date.now()}@example.com` } : body),
    });
    expect(res.ok, `${path} answered ${res.status}`).toBe(false);
  }
  expect(await emailsTo(account.email)).toBe(0);
});

test("a person passes the check on the reset form and one email is counted", async ({ page, baseURL }) => {
  const account = await signUp(baseURL!);
  await page.goto("/community/forgot-password");
  await page.fill("#email", account.email);
  await page.click('button[type="submit"]');
  await expect(page.getByText("a password reset link has been sent")).toBeVisible();
  await expect.poll(() => emailsTo(account.email)).toBe(1);
});

test("the sign-in code endpoint stops after three emails to one address", async ({ baseURL }) => {
  const account = await signUp(baseURL!);
  const statuses: number[] = [];
  for (let i = 0; i < 4; i++) {
    const res = await fetch(new URL("/api/auth/agent/claim", baseURL), {
      method: "POST",
      headers: { "Content-Type": "application/json", "cf-connecting-ip": `203.0.113.${Math.floor(Math.random() * 250)}` },
      body: JSON.stringify({ email: account.email, client_id: "monoagent", scope: "library:read" }),
    });
    statuses.push(res.status);
  }
  expect(statuses).toEqual([200, 200, 200, 429]);
  expect(await emailsTo(account.email)).toBe(3);
});

test("when the check cannot load, the form says so and stays closed", async ({ page }) => {
  await page.route("https://challenges.cloudflare.com/**", (route) => route.abort());
  await page.goto("/community/register");
  await expect(page.getByText("security check couldn't load")).toBeVisible();
  await expect(page.getByRole("button", { name: "Create account" })).toBeDisabled();
});
