"use client";

import { useParams, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import { inspectionLabel, isPaid, money, type Ticket } from "@/lib/sales";

// The buyer's own order: final price, who raised it, where it is cut, confirm, pay, pick up.
// Reached only with the private link from the email.

function day(d: string | null) {
  return d ? new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "";
}

function TicketView() {
  const id = String(useParams().id || "").toUpperCase();
  const params = useSearchParams();
  const k = params.get("k") || "";
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [cardReady, setCardReady] = useState(false);
  const [productName, setProductName] = useState("");
  const [error, setError] = useState("");
  const [gone, setGone] = useState("");
  const [busy, setBusy] = useState(false);

  const post = useCallback(
    async (body: Record<string, unknown>) => {
      const res = await fetch("/api/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, id, k }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw Object.assign(new Error(json.message || "That did not work. Try again."), { status: res.status });
      return json;
    },
    [id, k],
  );

  const load = useCallback(async () => {
    try {
      const json = await post({ action: "get" });
      setTicket(json.ticket);
      setCardReady(Boolean(json.cardReady));
      setProductName(String(json.productName || ""));
    } catch (err) {
      setGone(err instanceof Error ? err.message : "That link is not valid.");
    }
  }, [post]);

  useEffect(() => {
    load();
  }, [load]);

  async function confirm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      await post({ action: "confirm", street: f.get("street"), city: f.get("city"), state: f.get("state"), zip: f.get("zip") });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const json = await post({ action: "pay" });
      window.location.href = json.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work. Try again.");
      setBusy(false);
    }
  }

  if (gone) {
    return (
      <main className="section">
        <p className="eyebrow">Your order</p>
        <h1>We could not open that.</h1>
        <p className="notice" role="alert">{gone}</p>
      </main>
    );
  }
  if (!ticket) {
    return (
      <main className="section">
        <p className="eyebrow">Your order</p>
        <p className="muted">Loading…</p>
      </main>
    );
  }

  const paid = isPaid(ticket.pay_status);
  const cancelled = ticket.status === "cancelled";
  const step = cancelled ? "Cancelled" : ticket.picked_up_at ? "Picked up" : ticket.ready_at ? "Ready for pickup" : paid ? "Paid" : ticket.confirmed_at ? "Confirmed" : "Waiting for you to confirm";

  return (
    <main className="section">
      <p className="eyebrow">Your order · {ticket.id}</p>
      <h1>{step}.</h1>
      {error && <p className="notice" role="alert">{error}</p>}
      {params.get("paid") && !paid && !cancelled && (
        <p className="notice">Your payment is still coming through. Refresh this page in a minute.</p>
      )}
      <div className="grid">
        <article className="card">
          <h3>{productName || "Local beef"}{ticket.qty > 1 ? ` × ${ticket.qty}` : ""}</h3>
          <p style={{ fontSize: "1.6rem", margin: "4px 0" }}>{money(ticket.price_cents)}</p>
          <p>About {Math.round(Number(ticket.final_lb))} lb, packed frozen in {ticket.boxes} box{ticket.boxes === 1 ? "" : "es"}.</p>
          <p className="muted">This is the final price. There is nothing else to pay.</p>
        </article>
        <article className="card">
          <h3>Who you are buying from</h3>
          <p>{ticket.seller}{ticket.seller_area ? `, ${ticket.seller_area}` : ""}</p>
          <p className="muted">
            The rancher sells this meat to you. Local Beef Club took your order and keeps the record. It never owns the meat.
          </p>
        </article>
        <article className="card">
          <h3>Where it is cut and packed</h3>
          <p>{ticket.plant_name}{ticket.plant_est ? ` (Est. ${ticket.plant_est})` : ""}</p>
          <p><span className="tag">{inspectionLabel(ticket.inspection)}</span></p>
          <p className="muted">
            Every package carries the inspection mark.
            {ticket.ready_on ? ` Expected ready ${day(ticket.ready_on)}.` : ""}
          </p>
        </article>
      </div>

      {!cancelled && !ticket.confirmed_at && (
        <section className="section">
          <form className="card" onSubmit={confirm} style={{ maxWidth: 560 }}>
            <h2>Confirm your order</h2>
            <p className="muted">
              Your address goes on the sale record.
              {ticket.inspection === "state" ? " This beef is Georgia state-inspected, so by law it can only be sold to buyers in Georgia." : ""}
            </p>
            <label>Street address<input name="street" autoComplete="street-address" required /></label>
            <label>City<input name="city" autoComplete="address-level2" required /></label>
            <label>State<input name="state" defaultValue="GA" maxLength={2} autoComplete="address-level1" required /></label>
            <label>ZIP<input name="zip" inputMode="numeric" autoComplete="postal-code" required /></label>
            {!ticket.orders_open && <p className="notice">Orders are not open yet. We will email you when you can confirm.</p>}
            <button className="btn" type="submit" disabled={busy || !ticket.orders_open} style={{ marginTop: 14 }}>
              Confirm {money(ticket.price_cents)}
            </button>
            <p className="muted">Nothing is charged when you confirm. If the price does not work for you, reply to your email and we will cancel it.</p>
          </form>
        </section>
      )}

      {!cancelled && ticket.confirmed_at && !paid && (
        <section className="section">
          <div className="card" style={{ maxWidth: 560 }}>
            <h2>Pay {money(ticket.price_cents)}</h2>
            {cardReady ? (
              <>
                <p>Your card payment goes to {ticket.seller}. You will see the farm's name on your statement.</p>
                <button className="btn" type="button" onClick={pay} disabled={busy}>Pay by card</button>
              </>
            ) : (
              <p>
                Pay {ticket.seller} directly, by check or cash, before or at pickup. We will mark your order paid as soon as the rancher tells us.
              </p>
            )}
          </div>
        </section>
      )}

      {!cancelled && paid && (
        <section className="section">
          <div className="card" style={{ maxWidth: 560 }}>
            <h2>{ticket.picked_up_at ? "Thank you." : "Pickup"}</h2>
            <p>Paid {money(ticket.paid_cents)}{ticket.paid_at ? ` on ${new Date(ticket.paid_at).toLocaleDateString()}` : ""}.</p>
            {ticket.picked_up_at ? (
              <p>Picked up {new Date(ticket.picked_up_at).toLocaleDateString()}.</p>
            ) : ticket.ready_at ? (
              <p>
                Your boxes are ready at {ticket.plant_name}. Bring your ticket number, {ticket.id}, and a cooler. They are released to you by name.
              </p>
            ) : (
              <p>
                We will email you the day your boxes are ready at {ticket.plant_name}
                {ticket.ready_on ? `, expected ${day(ticket.ready_on)}` : ""}. You pick them up there by name.
              </p>
            )}
          </div>
        </section>
      )}

      <p className="muted">Ordered by {ticket.name}. Keep this link to yourself; anyone with it can see this order.</p>
    </main>
  );
}

export default function TicketPage() {
  return (
    <Suspense fallback={<main className="section"><p className="muted">Loading…</p></main>}>
      <TicketView />
    </Suspense>
  );
}
