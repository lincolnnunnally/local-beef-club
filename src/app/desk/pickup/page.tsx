"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { withOverlay, type Product } from "@/lib/catalog";
import type { Farmer, Reservation } from "@/lib/orders";
import { inspectionLabel, isPaid, type Lot } from "@/lib/sales";

// A sheet to print and hand the plant: who is coming for which boxes from one lot.

type Data = { reservations: Reservation[]; farmers: Farmer[]; lots: Lot[]; products: Product[] };

function Sheet() {
  const lotId = useSearchParams().get("lot") || "";
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/desk", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) throw new Error(res.status === 401 ? "Sign in at the desk first." : json.message || "Could not load.");
        setData({ reservations: json.reservations || [], farmers: json.farmers || [], lots: json.lots || [], products: withOverlay(json.catalog).allProducts });
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load."));
  }, []);

  if (error) return <main className="section"><p className="notice" role="alert">{error}</p><p><Link href="/desk">Back to the desk</Link></p></main>;
  if (!data) return <main className="section"><p className="muted">Loading…</p></main>;
  const lot = data.lots.find((l) => l.id === lotId);
  if (!lot) return <main className="section"><p className="notice">No lot with that number.</p><p><Link href="/desk">Back to the desk</Link></p></main>;
  const seller = data.farmers.find((f) => f.id === lot.farmer_id);
  const rows = data.reservations.filter((o) => o.lot_id === lot.id && o.status !== "cancelled" && o.confirmed_at);

  return (
    <main className="section sheet">
      <p className="eyebrow">Pickup sheet · {lot.id}</p>
      <h1>{lot.plant_name}</h1>
      <p>
        Seller: {seller?.farm_name || seller?.name}{lot.animal_tag ? ` · animal tag ${lot.animal_tag}` : ""} · {inspectionLabel(lot.inspection)}
        {lot.plant_est ? ` · Est. ${lot.plant_est}` : ""}{lot.ready_on ? ` · ready ${lot.ready_on}` : ""}
      </p>
      <p>Release boxes only to the person named, or someone they name to you. Unpaid orders are not released.</p>
      <div className="row no-print" style={{ marginTop: 0, marginBottom: 16 }}>
        <button className="btn" type="button" onClick={() => window.print()}>Print</button>
        <Link className="btn ghost" href="/desk">Back to the desk</Link>
      </div>
      {!rows.length ? (
        <p className="muted">No confirmed orders on this lot yet.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Ticket</th><th>Buyer</th><th>What</th><th>Boxes</th><th>lb</th><th>Paid</th><th>Picked up (sign)</th></tr></thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.name}<br /><span className="muted">{o.phone}</span></td>
                <td>{data.products.find((p) => p.id === o.product_id)?.name || o.product_id} × {o.qty}</td>
                <td>{o.boxes}</td>
                <td>{Math.round(Number(o.final_lb))}</td>
                <td>{isPaid(o.pay_status) ? "Yes" : "NO"}</td>
                <td style={{ minWidth: 160 }}>{o.picked_up_at ? `${o.picked_up_by}, ${new Date(o.picked_up_at).toLocaleDateString()}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default function PickupSheetPage() {
  return (
    <Suspense fallback={<main className="section"><p className="muted">Loading…</p></main>}>
      <Sheet />
    </Suspense>
  );
}
