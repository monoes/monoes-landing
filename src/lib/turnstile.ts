// Cloudflare Turnstile, the captcha on registration and password reset.
// The "1x000…" values are Cloudflare's published test keys, which always pass:
// https://developers.cloudflare.com/turnstile/troubleshooting/testing/
export const CAPTCHA_ENDPOINTS = ["/sign-up/email", "/request-password-reset"];
export const TURNSTILE_HOSTNAMES = ["monoes.me", "www.monoes.me"];

const SITE_KEY = "0x4AAAAAAHHxlkXt-4WKJ6-G"; // public by design
const TEST_SITE_KEY = "1x00000000000000000000AA";
const TEST_SECRET = "1x0000000000000000000000000000000AA";

export const turnstileSiteKey = (hostname: string) =>
  TURNSTILE_HOSTNAMES.includes(hostname) ? SITE_KEY : TEST_SITE_KEY;

/** A real deployment never falls back to the test key: without its secret, the captcha refuses every request. */
export function turnstileConfig(secret: string | undefined, isDeployment: boolean) {
  return isDeployment
    ? { secretKey: secret ?? "", allowedHostnames: TURNSTILE_HOSTNAMES }
    : { secretKey: secret || TEST_SECRET };
}
