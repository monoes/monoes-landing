import { sha256Base64Url } from "./community/hash-token.ts";

/** The part of D1 used here, so tests can run the same SQL on node:sqlite. */
export type EmailDb = {
  prepare(query: string): { bind(...values: unknown[]): { run(): Promise<{ meta: { changes: number } }> } };
};
export type EmailKind = "reset-password" | "sign-in-code";

const HOUR = 60 * 60;
const DAY = 24 * HOUR;

/**
 * Counted per kind, so flooding the open sign-in code endpoint cannot stop password resets.
 * `everyonePerDay` protects the Resend quota: raise it when real traffic gets near it.
 */
export const EMAIL_LIMITS = { recipientPerHour: 3, recipientPerDay: 10, ipPerHour: 10, everyonePerDay: 50 };

/** Cloudflare sets cf-connecting-ip and overwrites any value the client sends. An IPv6 visitor owns a whole /64. */
export function clientIp(headers?: Headers): string {
  const ip = headers?.get("cf-connecting-ip")?.trim().toLowerCase() || "unknown";
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups =
    tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}

/**
 * Takes one email out of the allowance, or returns false when a limit is reached. Check and insert are
 * one statement, so parallel requests cannot all pass before the first is counted.
 */
export async function reserveEmail(
  db: EmailDb,
  kind: EmailKind,
  to: string,
  headers?: Headers,
  now = new Date(),
): Promise<boolean> {
  const seconds = Math.floor(now.getTime() / 1000);
  const recipient = await sha256Base64Url(to.trim().toLowerCase());
  const ip = await sha256Base64Url(clientIp(headers));
  const { recipientPerHour, recipientPerDay, ipPerHour, everyonePerDay } = EMAIL_LIMITS;
  const { meta } = await db
    .prepare(
      `INSERT INTO email_send (id, kind, recipient_hash, ip_hash, created_at)
       SELECT ?1, ?2, ?3, ?4, ?5
       WHERE (SELECT count(*) FROM email_send WHERE kind = ?2 AND created_at > ?6 AND recipient_hash = ?3) < ?8
         AND (SELECT count(*) FROM email_send WHERE kind = ?2 AND created_at > ?7 AND recipient_hash = ?3) < ?9
         AND (SELECT count(*) FROM email_send WHERE kind = ?2 AND created_at > ?6 AND ip_hash = ?4) < ?10
         AND (SELECT count(*) FROM email_send WHERE kind = ?2 AND created_at > ?7) < ?11`,
    )
    .bind(
      crypto.randomUUID(),
      kind,
      recipient,
      ip,
      seconds,
      seconds - HOUR,
      seconds - DAY,
      recipientPerHour,
      recipientPerDay,
      ipPerHour,
      everyonePerDay,
    )
    .run();
  if (meta.changes > 0) return true;
  console.warn(`Email limit reached, not sending: ${kind}`);
  return false;
}

/** Call only after reserveEmail said yes. */
export async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: "monoes.me <noreply@monoes.me>", to, subject, text }),
    });
    if (!res.ok) console.error(`Failed to send email "${subject}": Resend answered ${res.status}`);
  } catch (error) {
    console.error(`Failed to send email "${subject}"`, error);
  }
}
