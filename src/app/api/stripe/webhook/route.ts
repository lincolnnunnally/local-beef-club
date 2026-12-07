import { NextResponse } from "next/server";
import { settle } from "@/lib/settle";
import { verifyStripeSignature } from "@/lib/stripe";

export const dynamic = "force-dynamic";

// Stripe Connect webhook (events from ranchers' accounts). It only tells us WHICH ticket to
// look at; settle() then asks Stripe directly whether that ticket's session was paid.

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || "";
  const payload = await request.text();
  if (!secret || !verifyStripeSignature(payload, request.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  let event: { type?: string; data?: { object?: { client_reference_id?: string; metadata?: { ticket?: string } } } };
  try {
    event = JSON.parse(payload);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const obj = event.data?.object;
    const ticket = String(obj?.metadata?.ticket || obj?.client_reference_id || "");
    if (/^LBC-[A-Z0-9]{6}$/.test(ticket)) {
      try {
        await settle(ticket);
      } catch {
        // Ask Stripe to send it again rather than lose a payment.
        return NextResponse.json({ ok: false }, { status: 500 });
      }
    }
  }
  return NextResponse.json({ ok: true });
}
