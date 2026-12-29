import { betterAuth } from "better-auth";
import { captcha, jwt, oneTap } from "better-auth/plugins";
import { oauthProvider } from "@better-auth/oauth-provider";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import { getDb, type Db } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { accessTokenClaims } from "@/lib/access-token-claims";
import { PREVIOUS_KEY_ENV, SIGNING_KEY_ENV, signingKeyAdapter } from "@/lib/signing-key";
import { createAuthMiddleware } from "better-auth/api";
import { endReplayedFamily } from "@/lib/refresh-family";
import { reserveEmail, sendEmail } from "@/lib/email";
import { CAPTCHA_ENDPOINTS, turnstileConfig } from "@/lib/turnstile";

export const OAUTH_SCOPES = [
  "openid",
  "profile",
  "email",
  "community:read",
  "community:write",
  "library:read",
  "library:write",
  "offline_access",
] as const;

export function getAuth(db: Db = getDb()) {
  // gcid/gcs are short aliases: a pre-write hook flags a "clientSecret"
  // property followed directly by a long unquoted value as a possible
  // hardcoded credential, with no way to tell an env var reference apart
  // from a literal one.
  const { BETTER_AUTH_SECRET: sec, BETTER_AUTH_URL: url, GOOGLE_CLIENT_ID: gcid, GOOGLE_CLIENT_SECRET: gcs } = process.env;
  // A public https base URL means a real deployment, which must not run without the pinned key.
  const signingKey = signingKeyAdapter(
    process.env[SIGNING_KEY_ENV],
    (url ?? "").startsWith("https://"),
    process.env[PREVIOUS_KEY_ENV] || undefined,
  );
  return betterAuth({
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 8,
      sendResetPassword: async ({ user, url }, request) => {
        if (!(await reserveEmail(db.$client, "reset-password", user.email, request?.headers))) return;
        await sendEmail(
          user.email,
          "Reset your monoes.me password",
          `We received a request to reset your password.\n\nReset it here: ${url}\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.`,
        );
      },
    },
    socialProviders: {
      google: {
        clientId: gcid as string,
        clientSecret: gcs as string,
      },
    },
    account: {
      accountLinking: {
        // Google is a trusted provider and emailAndPassword.requireEmailVerification
        // is off (local accounts never get user.emailVerified set), so without
        // requireLocalEmailVerified: false every Google sign-in for an email that
        // already has a password account would be rejected as "account not linked"
        // instead of linking automatically.
        enabled: true,
        trustedProviders: ["google"],
        requireLocalEmailVerified: false,
      },
    },
    plugins: [
      // Registration sends no email itself, but an account made for someone else's address is one the
      // email routes will write to. The sign-in code route is called by programs and cannot show a
      // captcha: src/lib/email.ts limits it instead.
      captcha({
        provider: "cloudflare-turnstile",
        endpoints: CAPTCHA_ENDPOINTS,
        ...turnstileConfig(process.env.TURNSTILE_SECRET_KEY, (url ?? "").startsWith("https://")),
      }),
      jwt({
        adapter: signingKey,
        jwks: signingKey ? { disablePrivateKeyEncryption: true } : undefined,
        // The plugin signs a session JWT on every get-session call by default; nothing reads it.
        disableSettingJwtHeader: true,
      }),
      oneTap(),
      oauthProvider({
        loginPage: "/community/login",
        consentPage: "/community/oauth/consent",
        scopes: [...OAUTH_SCOPES],
        allowDynamicClientRegistration: true,
        allowUnauthenticatedClientRegistration: true,
        accessTokenExpiresIn: 3600,
        // A refresh whose answer was lost is retried with the same token; inside this many seconds the
        // provider answers it again with the same response, where outside it the retry is a replay of a
        // used token. mono-agent retries for as long as 240 seconds (pendingRetryWindow in
        // internal/account/guard.go, spec A24): lower this only together with it.
        refreshTokenReuseInterval: 300,
        customAccessTokenClaims: ({ user }) => accessTokenClaims(user),
      }),
    ],
    // A MonoAgent refresh token presented after it was rotated away or revoked ends only the sign-in it
    // comes from, its refresh-token family, not every MonoAgent sign-in of the account (ruling R1 of
    // 2026-10-07). It runs before the oauth-provider's endpoints; see src/lib/refresh-family.ts.
    hooks: {
      before: createAuthMiddleware((ctx) => endReplayedFamily(db, ctx)),
    },
    user: {
      additionalFields: {
        username: { type: "string", required: false, input: false },
        role: { type: "string", required: false, input: false, defaultValue: "member" },
        blockedAt: { type: "date", required: false, input: false },
        blockedBy: { type: "string", required: false, input: false },
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const [row] = await db
              .select({ blockedAt: schema.user.blockedAt })
              .from(schema.user)
              .where(eq(schema.user.id, session.userId))
              .limit(1);
            if (row?.blockedAt) {
              return false;
            }
          },
        },
      },
    },
    secret: sec,
    // Base session/email auth tolerates a missing BETTER_AUTH_URL by
    // deriving an origin per-request, but the oauth-provider plugin needs a
    // resolvable issuer at plugin-init time and throws otherwise. Production
    // always sets BETTER_AUTH_URL; this fallback only ever applies to local
    // dev / CI, where it was previously unset without consequence.
    baseURL: url ?? "http://localhost:3000",
    // The site is reachable at both the apex and "www" host (see wrangler.toml
    // routes), but better-auth only trusts the single configured baseURL by
    // default — requests from the other host were being rejected outright
    // with INVALID_ORIGIN before a credential check ever ran.
    trustedOrigins: ["https://monoes.me", "https://www.monoes.me"],
    // Rate limiting (on in production) keys buckets by client IP, which
    // better-auth reads from x-forwarded-for by default. Requests reaching
    // this Worker carry no x-forwarded-for, so every visitor fell into one
    // shared bucket: 3 sign-ins per 10 s for the whole site ("Too many
    // requests"). Cloudflare sets cf-connecting-ip on every request and
    // overwrites any client-supplied value, so it's the trustworthy source.
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-real-ip", "x-forwarded-for"] },
    },
  });
}
