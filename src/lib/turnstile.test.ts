import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { turnstileConfig, turnstileSiteKey } from "./turnstile.ts";

describe("turnstile", () => {
  it("never uses the always-pass test keys on the live site", () => {
    assert.equal(turnstileConfig(undefined, true).secretKey, "");
    assert.deepEqual(turnstileConfig("real", true), {
      secretKey: "real",
      allowedHostnames: ["monoes.me", "www.monoes.me"],
    });
    for (const host of ["monoes.me", "www.monoes.me"]) assert.match(turnstileSiteKey(host), /^0x[\w-]+$/);
  });

  it("uses the test keys everywhere else", () => {
    assert.match(turnstileConfig(undefined, false).secretKey, /^1x0+AA$/);
    assert.match(turnstileSiteKey("localhost"), /^1x0+AA$/);
  });
});
