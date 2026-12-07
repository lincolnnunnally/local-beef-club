// Stripe Connect, called with fetch the same way mail.ts calls Resend (no SDK).
//
// The rancher is the seller. Each rancher has his own Stripe account (a "connected account").
// The buyer's card is charged ON the rancher's account (Stripe-Account header), and the Club's
// commission is taken as the application fee. The Club never holds the rancher's money.
// See docs/LICENSING.md, "Money".
//
// Nothing here runs until STRIPE_SECRET_KEY is set AND every item on the desk checklist is ticked
// (the database refuses first: lbc_server_pay_ctx, lbc_server_rancher_ctx).

import { createHmac, timingSafeEqual } from "node:crypto";

export function stripeReady() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

/** Commission in basis points. 1000 = 10% (docs/MARKETPLACE-LAUNCH.md). */
export function feeBps() {
  const n = Number(process.env.LBC_FEE_BPS);
  return Number.isFinite(n) && n >= 0 && n <= 3000 ? Math.round(n) : 1000;
}

/** `bps` is the commission agreed with that rancher on the desk; without one the default applies. */
export function feeFor(cents: number, bps?: number | null) {
  const rate = typeof bps === "number" && bps >= 0 && bps <= 3000 ? bps : feeBps();
  return Math.round((cents * rate) / 10000);
}

type Params = Record<string, string | number | boolean | undefined>;

export async function stripe<T = Record<string, unknown>>(
  method: "GET" | "POST",
  path: string,
  params: Params = {},
  account?: string,
): Promise<T> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Card payment is not set up.");
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) body.append(k, String(v));
  const headers: Record<string, string> = { Authorization: `Bearer ${key}` };
  if (account) headers["Stripe-Account"] = account;
  if (method === "POST") headers["Content-Type"] = "application/x-www-form-urlencoded";
  const url = `https://api.stripe.com/v1/${path}${method === "GET" && body.size ? `?${body}` : ""}`;
  const res = await fetch(url, { method, headers, body: method === "POST" ? body : undefined, cache: "no-store" });
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
  if (!res.ok) throw new Error(json.error?.message || `Stripe ${res.status}`);
  return json as T;
}

/** Verify a Stripe webhook signature (v1 scheme, 5 minute tolerance). */
export function verifyStripeSignature(payload: string, header: string | null, secret: string) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${parts.t}.${payload}`).digest("hex");
  return header
    .split(",")
    .filter((p) => p.startsWith("v1="))
    .some((p) => {
      const got = Buffer.from(p.slice(3));
      const want = Buffer.from(expected);
      return got.length === want.length && timingSafeEqual(got, want);
    });
}
