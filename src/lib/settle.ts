// One place that turns "Stripe says this session was paid" into a paid order.
// Called when the buyer returns from Stripe and again by the webhook, so the first
// payment never depends on the webhook arriving. It always asks Stripe itself;
// nothing in a browser request or a webhook body is trusted for the amount.

import { rpc } from "@/lib/db";
import { alertRecipients, publicUrl, sendEmail } from "@/lib/mail";
import { money, serverKey } from "@/lib/sales";
import { feeFor, stripe, stripeReady } from "@/lib/stripe";

type Lookup = {
  id: string;
  email: string;
  name: string;
  price_cents: number;
  stripe_session: string | null;
  pay_status: string;
  account: string | null;
  seller: string;
} | null;

type Session = { id: string; payment_status: string; amount_total: number; payment_intent: string | null };

export async function settle(ticket: string): Promise<"paid" | "already" | "not-paid" | "skipped"> {
  const k = serverKey();
  if (!k || !stripeReady()) return "skipped";
  const row = await rpc<Lookup>("lbc_server_pay_lookup", { k, p_id: ticket });
  if (!row || !row.stripe_session || !row.account) return "skipped";
  if (row.pay_status === "paid" || row.pay_status === "offline") return "already";
  const session = await stripe<Session>("GET", `checkout/sessions/${row.stripe_session}`, {}, row.account);
  if (session.payment_status !== "paid") return "not-paid";
  const first = await rpc<boolean>("lbc_server_paid", {
    k,
    p_id: ticket,
    p_session: session.id,
    p_pi: session.payment_intent || "",
    p_cents: session.amount_total,
    p_fee: feeFor(session.amount_total),
  });
  if (!first) return "already";
  await sendEmail({
    to: [row.email],
    subject: `Paid: your Local Beef Club order ${ticket}`,
    text: [
      `Hi ${row.name},`,
      "",
      `Your payment of ${money(session.amount_total)} to ${row.seller} went through. Ticket ${ticket}.`,
      "",
      "We will write again when your boxes are ready at the plant, with the pickup hours.",
      "",
      `Local Beef Club · ${publicUrl()}`,
    ].join("\n"),
  });
  const alerts = alertRecipients();
  if (alerts.length) {
    await sendEmail({ to: alerts, subject: `Paid ${ticket}: ${money(session.amount_total)} to ${row.seller}`, text: `${row.name} · ${row.email}\nDesk: ${publicUrl()}/desk` });
  }
  return "paid";
}
