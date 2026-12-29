import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
// @ts-expect-error -- @types/node 20 predates node:sqlite; CI runs Node 22, which has it
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { EMAIL_LIMITS, clientIp, reserveEmail, type EmailDb } from "./email.ts";

/** The real migration on an in-memory SQLite. */
function testDb(): EmailDb {
  const sqlite = new DatabaseSync(":memory:");
  const file = readdirSync("drizzle").find((f) => f.endsWith("_email_send.sql"));
  sqlite.exec(readFileSync(`drizzle/${file}`, "utf8"));
  return {
    prepare: (query) => ({
      bind: (...values) => ({
        run: async () => ({
          meta: { changes: Number(sqlite.prepare(query).run(...(values as SQLInputValue[])).changes) },
        }),
      }),
    }),
  };
}
const from = (ip: string) => new Headers({ "cf-connecting-ip": ip });
const T0 = new Date("2026-12-29T12:00:00Z");
const later = (hours: number) => new Date(T0.getTime() + hours * 3_600_000 + 1000);

describe("reserveEmail", () => {
  it("stops one address after the hourly limit, whatever its case or the sender's IP, and allows it again later", async () => {
    const db = testDb();
    for (let i = 0; i < EMAIL_LIMITS.recipientPerHour; i++) {
      assert.equal(await reserveEmail(db, "sign-in-code", "a@example.com", from(`1.1.1.${i}`), T0), true);
    }
    assert.equal(await reserveEmail(db, "sign-in-code", " A@Example.com", from("9.9.9.9"), T0), false);
    assert.equal(await reserveEmail(db, "sign-in-code", "b@example.com", from("9.9.9.9"), T0), true);
    assert.equal(await reserveEmail(db, "sign-in-code", "a@example.com", from("9.9.9.9"), later(1)), true);
  });

  it("stops one address after the daily limit even when spread over hours", async () => {
    const db = testDb();
    let sent = 0;
    for (let i = 0; i < 20; i++) {
      if (await reserveEmail(db, "sign-in-code", "a@example.com", from(`1.1.1.${i}`), later(i))) sent++;
    }
    assert.equal(sent, EMAIL_LIMITS.recipientPerDay);
  });

  it("stops one IP that goes through many addresses, counting an IPv6 /64 as one", async () => {
    const db = testDb();
    let sent = 0;
    for (let i = 1; i <= 30; i++) {
      if (await reserveEmail(db, "sign-in-code", `u${i}@example.com`, from(`2001:db8:1:2::${i}`), T0)) sent++;
    }
    assert.equal(sent, EMAIL_LIMITS.ipPerHour);
  });

  it("caps the day for everyone, in parallel too, without touching the other kind", async () => {
    const db = testDb();
    const results = await Promise.all(
      Array.from({ length: 200 }, (_, i) =>
        reserveEmail(db, "sign-in-code", `u${i}@example.com`, from(`10.0.0.${i}`), T0),
      ),
    );
    assert.equal(results.filter(Boolean).length, EMAIL_LIMITS.everyonePerDay);
    assert.equal(await reserveEmail(db, "reset-password", "u1@example.com", from("10.0.0.1"), T0), true);
  });
});

describe("clientIp", () => {
  it("keeps IPv4, reduces IPv6 to its /64 and ignores headers a client can set", () => {
    assert.equal(clientIp(from("1.2.3.4")), "1.2.3.4");
    assert.equal(clientIp(from("2001:0db8:1:2:3:4:5:6")), "2001:db8:1:2::/64");
    assert.equal(clientIp(from("2001:db8::1")), "2001:db8:0:0::/64");
    assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4" })), "unknown");
    assert.equal(clientIp(undefined), "unknown");
  });
});
