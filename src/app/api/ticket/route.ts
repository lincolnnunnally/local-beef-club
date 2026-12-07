import { liveCatalog } from "@/lib/live-catalog";
import { fail, ok, readJson, str } from "@/lib/api";
import { rpc } from "@/lib/db";
import { publicUrl } from "@/lib/mail";
import { serverKey, type Ticket } from "@/lib/sales";
import { settle } from "@/lib/settle";
import { feeFor, stripe, stripeReady } from "@/lib/stripe";

export const dynamic = "force-dynamic";

// The buyer's own order, reached with the ticket number and the private token from the email.
// POST { action: get | confirm | pay, id, k, ... }

type PayCtx = {
  id: string;
  email: string;
  name: string;
  product_id: string;
  qty: number;
  price_cents: number;
  final_lb: number;
  account: string;
  seller: string;
  fee_bps: number | null;
};

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("Send the form again.");
  const id = str(body.id).toUpperCase();
  const k = str(body.k);
  const action = str(body.action);
  if (!/^LBC-[A-Z0-9]{6}$/.test(id) || k.length < 32) return fail("That link is not valid. Use the link in your email.", 404);

  try {
    if (action === "get") {
      let ticket = await rpc<Ticket | null>("lbc_ticket", { p_id: id, p_tok: k });
      if (!ticket) return fail("That link is not valid any more. Reply to your email and we will send a new one.", 404);
      // Back from Stripe, or the webhook was slow: ask Stripe once and re-read.
      if (ticket.pay_status === "started") {
        const result = await settle(id).catch(() => "skipped");
        if (result === "paid" || result === "already") ticket = (await rpc<Ticket | null>("lbc_ticket", { p_id: id, p_tok: k })) || ticket;
      }
      const productName = (await liveCatalog()).allProducts.find((p) => p.id === ticket?.product_id)?.name || "";
      return ok({ ticket, productName, cardReady: Boolean(ticket.card_open && stripeReady() && serverKey()) });
    }

    if (action === "confirm") {
      await rpc("lbc_ticket_confirm", {
        p_id: id,
        p_tok: k,
        p: { street: str(body.street), city: str(body.city), state: str(body.state), zip: str(body.zip) },
      });
      return ok();
    }

    if (action === "pay") {
      if (!stripeReady() || !serverKey()) return fail("Card payment is not open yet. Pay the rancher directly at pickup.", 409);
      const ctx = await rpc<PayCtx>("lbc_server_pay_ctx", { k: serverKey(), p_id: id, p_tok: k });
      const product = (await liveCatalog()).allProducts.find((p) => p.id === ctx.product_id);
      const back = `${publicUrl()}/ticket/${id}?k=${k}`;
      const session = await stripe<{ id: string; url: string }>(
        "POST",
        "checkout/sessions",
        {
          mode: "payment",
          client_reference_id: id,
          customer_email: ctx.email,
          "line_items[0][quantity]": 1,
          "line_items[0][price_data][currency]": "usd",
          "line_items[0][price_data][unit_amount]": ctx.price_cents,
          "line_items[0][price_data][product_data][name]": `${product?.name || "Local beef"}${ctx.qty > 1 ? ` × ${ctx.qty}` : ""}, about ${Math.round(Number(ctx.final_lb))} lb, from ${ctx.seller}`,
          "payment_intent_data[application_fee_amount]": feeFor(ctx.price_cents, ctx.fee_bps),
          "payment_intent_data[description]": `Local Beef Club ${id}`,
          "metadata[ticket]": id,
          success_url: `${back}&paid=1`,
          cancel_url: back,
        },
        ctx.account,
      );
      await rpc("lbc_server_session", { k: serverKey(), p_id: id, p_session: session.id });
      return ok({ url: session.url });
    }
  } catch (err) {
    return fail(err instanceof Error ? err.message : "That did not work. Try again.", 422);
  }
  return fail("Unknown action.");
}
