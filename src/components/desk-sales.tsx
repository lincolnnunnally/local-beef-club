"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import type { Drop, Processor, Product } from "@/lib/catalog";
import type { Farmer, Reservation } from "@/lib/orders";
import { GATES, inspectionLabel, isPaid, money, type Gates, type Lot } from "@/lib/sales";

// The sale itself on the desk: the checklist that opens orders, ranchers' seller links, one lot per
// animal, each buyer's final price, payment and pickup, and the broker's record of every sale.

export type SalesData = {
  reservations: Reservation[];
  farmers: Farmer[];
  lots: Lot[];
  gates: Gates;
  ordersOpen: boolean;
  paymentsOpen: boolean;
  drops: Drop[];
  products: Product[];
  processors: Processor[];
  defaultFeeBps: number;
};

type Props = {
  data: SalesData;
  post: (body: Record<string, unknown>) => Promise<Record<string, unknown>>;
  reload: () => Promise<void>;
};

function csvCell(v: unknown) {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** One row per sale, with what a meat broker has to keep (9 CFR 320.1). */
function recordsCsv(data: SalesData) {
  const head = [
    "Ticket", "Lot", "Product", "Net weight (lb)", "Containers (boxes)", "Buyer", "Buyer address",
    "Seller", "Seller address", "Plant", "Establishment", "Inspection", "Consignee", "Method of shipment",
    "Carrier", "Confirmed", "Paid", "Amount", "Commission", "How paid", "Picked up", "Picked up by",
  ];
  const rows = data.reservations
    .filter((o) => o.lot_id && o.confirmed_at && o.status !== "cancelled")
    .map((o) => {
      const lot = data.lots.find((l) => l.id === o.lot_id);
      const seller = data.farmers.find((f) => f.id === lot?.farmer_id);
      const product = data.products.find((p) => p.id === o.product_id);
      return [
        o.id, o.lot_id, `${product?.name || o.product_id} x ${o.qty}`, o.final_lb, o.boxes, o.name,
        [o.addr_street, o.addr_city, o.addr_state, o.addr_zip].filter(Boolean).join(", "),
        seller?.farm_name || seller?.name, seller?.address, lot?.plant_name, lot?.plant_est,
        lot ? inspectionLabel(lot.inspection) : "", o.name, "Buyer pickup at the plant", "None (buyer)",
        o.confirmed_at?.slice(0, 10), o.paid_at?.slice(0, 10), o.paid_cents ? (o.paid_cents / 100).toFixed(2) : "",
        o.fee_cents ? (o.fee_cents / 100).toFixed(2) : "", o.pay_method, o.picked_up_at?.slice(0, 10), o.picked_up_by,
      ];
    });
  return [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
}

export function DeskSales({ data, post, reload }: Props) {
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(body: Record<string, unknown>, done?: (json: Record<string, unknown>) => string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const json = await post(body);
      if (done) setNotice(done(json));
      await reload();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function addLot(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const okay = await run(
      {
        action: "lot",
        lot: {
          farmerId: f.get("farmerId"), dropId: f.get("dropId"), plantName: f.get("plantName"), plantEst: f.get("plantEst"),
          inspection: f.get("inspection"), animalTag: f.get("animalTag"), harvestOn: f.get("harvestOn"),
          readyOn: f.get("readyOn"), packagedLb: f.get("packagedLb"), note: f.get("note"),
        },
      },
      (json) => `Lot ${json.id} saved.`,
    );
    if (okay) form.reset();
  }

  function download() {
    const url = URL.createObjectURL(new Blob([recordsCsv(data)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `local-beef-club-sales-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const sellers = data.farmers.filter((f) => f.status !== "declined");
  const live = data.reservations.filter((o) => o.status !== "cancelled");
  const termsOk = Boolean(data.gates.seller_terms?.done);
  const DROPS = data.drops;
  const lotLabel = (l: Lot) => {
    const f = data.farmers.find((x) => x.id === l.farmer_id);
    return `${l.id} · ${f?.farm_name || f?.name || "rancher"}${l.animal_tag ? ` · tag ${l.animal_tag}` : ""}`;
  };

  return (
    <>
      <section className="section">
        <h2>Before the first sale</h2>
        <p>
          <span className={`dot ${data.ordersOpen ? "green" : "yellow"}`} />
          {data.ordersOpen ? "Orders are open: you can send final prices and buyers can confirm." : "Orders are closed. Nobody can be sent a price or confirm until the first five are ticked."}
          {" "}
          {data.paymentsOpen ? "Card payment is open." : "Card payment is closed; buyers pay the rancher directly."}
        </p>
        {error && <p className="notice" role="alert">{error}</p>}
        {notice && <p className="notice" style={{ wordBreak: "break-all" }}>{notice}</p>}
        <div className="grid">
          {GATES.map((g) => {
            const state = data.gates[g.key];
            return (
              <article className="card" key={g.key}>
                <label style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: 0, fontSize: "1rem" }}>
                  <input
                    type="checkbox"
                    style={{ width: "auto", marginTop: 5 }}
                    checked={Boolean(state?.done)}
                    disabled={busy}
                    onChange={(e) => run({ action: "gate", key: g.key, done: e.target.checked, note: state?.note || "" })}
                  />
                  <span>{g.label}</span>
                </label>
                <p className="muted">{g.help}</p>
                <input
                  defaultValue={state?.note || ""}
                  placeholder="Note (date, who said it, license number)"
                  onBlur={(e) => e.target.value !== (state?.note || "") && run({ action: "gate", key: g.key, done: Boolean(state?.done), note: e.target.value })}
                />
              </article>
            );
          })}
        </div>
      </section>

      <section className="section">
        <h2>Ranchers as sellers</h2>
        <p className="muted">
          A rancher gets on this list by filling in the form at /sell. You can fill it in for him:{" "}
          <Link href="/sell" style={{ textDecoration: "underline" }}>add a rancher</Link>. Then write down the deal you reached, send him his link, and he accepts the terms there.
        </p>
        {!sellers.length ? (
          <p className="muted">No ranchers yet.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Rancher</th><th>The deal</th><th>Seller terms</th><th>Card payments</th><th>Private link</th></tr></thead>
            <tbody>
              {sellers.map((f) => (
                <tr key={f.id}>
                  <td>{f.farm_name || f.name}<br /><span className="muted">{f.address || "No mailing address yet"}</span></td>
                  <td>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const d = new FormData(e.currentTarget);
                        run({ action: "deal", id: f.id, percent: d.get("percent"), note: d.get("note") }, () => `Deal saved for ${f.farm_name || f.name}. He sees it on his page.`);
                      }}
                    >
                      <label style={{ margin: 0, fontSize: ".85rem" }}>Club commission %
                        <input name="percent" type="number" min="0" max="30" step="0.5" defaultValue={f.fee_bps !== null && f.fee_bps !== undefined ? f.fee_bps / 100 : ""} placeholder={`${data.defaultFeeBps / 100} unless set`} />
                      </label>
                      <textarea name="note" defaultValue={f.deal_note || ""} placeholder="What you agreed: his price per pound or per animal, who pays the plant, when he is paid" style={{ marginTop: 6, minHeight: 70, minWidth: 220 }} />
                      <button className="btn ghost" type="submit" disabled={busy} style={{ marginTop: 6 }}>Save deal</button>
                    </form>
                  </td>
                  <td>{f.agreed_at ? `Accepted by ${f.agreed_name} on ${new Date(f.agreed_at).toLocaleDateString()}` : "Not accepted"}</td>
                  <td>{f.stripe_ready ? "Connected" : f.stripe_account_id ? "Started, not finished" : "Not connected"}</td>
                  <td>
                    <button
                      className="btn ghost"
                      type="button"
                      disabled={busy || !termsOk}
                      onClick={() =>
                        run({ action: "farmer-link", id: f.id, email: f.email || "", name: f.name }, (json) =>
                          `${json.emailed ? `Emailed to ${f.email}.` : "Not emailed (no address, or email is off). Send this to the rancher yourself:"} ${json.link}`,
                        )
                      }
                    >
                      {f.agreed_at ? "Send a new link" : "Send seller link"}
                    </button>
                    {!termsOk && <><br /><span className="muted">Tick “Seller terms approved” first.</span></>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className="muted">Sending a new link turns the old one off.</p>
      </section>

      <section className="section">
        <h2>Lots</h2>
        <p className="muted">One lot per animal: whose it was, where it was cut and when. Every sale points at its lot, so a recall finds its buyers.</p>
        {data.lots.length > 0 && (
          <table className="table">
            <thead><tr><th>Lot</th><th>Plant</th><th>Dates</th><th>Sold</th><th /></tr></thead>
            <tbody>
              {data.lots.map((l) => {
                const mine = live.filter((o) => o.lot_id === l.id);
                const lb = mine.reduce((n, o) => n + Number(o.final_lb || 0), 0);
                return (
                  <tr key={l.id}>
                    <td>{lotLabel(l)}{l.note && <><br /><span className="muted">{l.note}</span></>}</td>
                    <td>{l.plant_name}{l.plant_est ? ` (Est. ${l.plant_est})` : ""}<br /><span className="muted">{inspectionLabel(l.inspection)}</span></td>
                    <td>Harvest {l.harvest_on || "not set"}<br /><span className="muted">Ready {l.ready_on || "not set"}</span></td>
                    <td>{mine.length} order{mine.length === 1 ? "" : "s"} · {Math.round(lb)} lb{l.packaged_lb ? ` of ${Math.round(Number(l.packaged_lb))} lb` : ""}</td>
                    <td><Link className="btn ghost" href={`/desk/pickup?lot=${l.id}`}>Pickup sheet</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        <form className="card" onSubmit={addLot} style={{ maxWidth: 720, marginTop: 16 }}>
          <h3>Add a lot</h3>
          <div className="grid">
            <label>Rancher
              <select name="farmerId" required defaultValue="">
                <option value="" disabled>Choose</option>
                {sellers.map((f) => <option key={f.id} value={f.id}>{f.farm_name || f.name}</option>)}
              </select>
            </label>
            <label>Drop
              <select name="dropId" defaultValue={DROPS[0]?.id || ""}>
                <option value="">No drop</option>
                {DROPS.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
              </select>
            </label>
            <label>Plant<input name="plantName" list="lbc-plants" defaultValue={data.processors[0]?.name || ""} required /><datalist id="lbc-plants">{data.processors.map((x) => <option key={x.id} value={x.name} />)}</datalist></label>
            <label>Establishment number<input name="plantEst" placeholder="53" /></label>
            <label>Inspection
              <select name="inspection" defaultValue="state">
                <option value="state">Georgia state inspected (Georgia buyers only)</option>
                <option value="usda">USDA inspected</option>
              </select>
            </label>
            <label>Animal tag<input name="animalTag" /></label>
            <label>Harvest date<input name="harvestOn" type="date" /></label>
            <label>Ready date<input name="readyOn" type="date" /></label>
            <label>Packaged pounds<input name="packagedLb" type="number" min="0" step="0.1" /></label>
            <label>Note<input name="note" /></label>
          </div>
          <button className="btn" type="submit" disabled={busy || !sellers.length} style={{ marginTop: 14 }}>Save lot</button>
        </form>
      </section>

      <section className="section">
        <h2>Final price, payment and pickup</h2>
        <div className="row" style={{ marginTop: 0, marginBottom: 12 }}>
          <button className="btn ghost" type="button" onClick={download}>Download sale records (CSV)</button>
        </div>
        <p className="muted">
          A customer gets on this list by reserving at /order. For someone who called or stopped you in town, fill it in for them:{" "}
          <Link href="/order" style={{ textDecoration: "underline" }}>add an order for a customer</Link>.
        </p>
        <p className="muted">The file has what a meat broker must keep for each sale: product, weight, boxes, buyer and seller with addresses, plant, how it left and when.</p>
        {!live.length ? (
          <p className="muted">No reservations yet.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Ticket</th><th>Where it stands</th><th>Next step</th></tr></thead>
            <tbody>
              {live.map((o) => {
                const product = data.products.find((p) => p.id === o.product_id);
                const paid = isPaid(o.pay_status);
                return (
                  <tr key={o.id}>
                    <td>{o.id}<br /><span className="muted">{o.name} · {product?.name || o.product_id} × {o.qty}</span></td>
                    <td>
                      {!o.quoted_at && "No final price yet"}
                      {o.quoted_at && <>{money(o.price_cents)} · {Math.round(Number(o.final_lb))} lb · {o.boxes} box{o.boxes === 1 ? "" : "es"} · {o.lot_id}</>}
                      {o.quoted_at && <><br /><span className="muted">
                        {o.confirmed_at ? `Confirmed, ${o.addr_city}, ${o.addr_state}` : "Waiting for the buyer to confirm"}
                        {paid ? ` · paid ${money(o.paid_cents)} (${o.pay_method || o.pay_status})${o.fee_cents ? `, commission ${money(o.fee_cents)}` : ""}` : o.pay_status === "started" ? " · card payment started" : ""}
                        {o.picked_up_at ? ` · picked up by ${o.picked_up_by}` : o.ready_at ? " · ready" : ""}
                      </span></>}
                    </td>
                    <td>
                      {!paid && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const f = new FormData(e.currentTarget);
                            run(
                              { action: "quote", id: o.id, lotId: f.get("lotId"), price: f.get("price"), lb: f.get("lb"), boxes: f.get("boxes"), email: o.email, name: o.name },
                              (json) => `${json.emailed ? `Final price emailed to ${o.email}.` : "Not emailed (email is off). Send this to the buyer yourself:"} ${json.link}`,
                            );
                          }}
                        >
                          <select name="lotId" required defaultValue={o.lot_id || ""} aria-label="Lot">
                            <option value="" disabled>Lot</option>
                            {data.lots.map((l) => <option key={l.id} value={l.id}>{lotLabel(l)}</option>)}
                          </select>
                          <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                            <input name="price" type="number" min="1" step="0.01" placeholder="Price $" aria-label="Final price in dollars" required defaultValue={o.price_cents ? o.price_cents / 100 : ""} />
                            <input name="lb" type="number" min="1" step="0.1" placeholder="lb" aria-label="Pounds" required defaultValue={o.final_lb ?? Math.round(Number(o.est_lb)) ?? ""} />
                            <input name="boxes" type="number" min="1" step="1" placeholder="Boxes" aria-label="Boxes" required defaultValue={o.boxes ?? o.qty} />
                          </div>
                          <button className="btn ghost" type="submit" disabled={busy || !data.ordersOpen || !data.lots.length} style={{ marginTop: 6 }}>
                            {o.quoted_at ? "Send a changed price" : "Send final price"}
                          </button>
                        </form>
                      )}
                      {o.confirmed_at && !paid && (
                        <form
                          style={{ marginTop: 10 }}
                          onSubmit={(e) => {
                            e.preventDefault();
                            const f = new FormData(e.currentTarget);
                            run({ action: "paid-offline", id: o.id, amount: f.get("amount"), method: f.get("method") }, () => `${o.id} marked paid.`);
                          }}
                        >
                          <div style={{ display: "flex", gap: 6 }}>
                            <input name="amount" type="number" min="1" step="0.01" aria-label="Amount paid to the rancher" required defaultValue={o.price_cents ? o.price_cents / 100 : ""} />
                            <select name="method" aria-label="How it was paid" defaultValue="check">
                              <option value="check">Check</option>
                              <option value="cash">Cash</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                          <button className="btn ghost" type="submit" disabled={busy} style={{ marginTop: 6 }}>Rancher was paid directly</button>
                        </form>
                      )}
                      {paid && !o.picked_up_at && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            run({ action: "pickup", id: o.id, who: new FormData(e.currentTarget).get("who") }, () => `${o.id} picked up.`);
                          }}
                        >
                          <input name="who" placeholder="Who picked it up" aria-label="Who picked it up" required defaultValue={o.name} />
                          <button className="btn ghost" type="submit" disabled={busy} style={{ marginTop: 6 }}>Mark picked up</button>
                        </form>
                      )}
                      {o.picked_up_at && <span className="muted">Done {new Date(o.picked_up_at).toLocaleDateString()}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!data.ordersOpen && <p className="muted">The price buttons turn on when orders are open (checklist above).</p>}
      </section>
    </>
  );
}
