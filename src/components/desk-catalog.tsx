"use client";

import { useState } from "react";
import { DROP_STATUSES, FARMS, PROCESSORS, PRODUCTS, SPECIES, withOverlay, type CatalogOverlay, type Drop } from "@/lib/catalog";

// What is for sale, set from the desk: the price of each box, whether it shows on the site, and the drops.
// Saved as one overlay on top of src/lib/catalog.ts; the shop, the order form and the drops page read it.

type Props = {
  overlay: CatalogOverlay;
  post: (body: Record<string, unknown>) => Promise<Record<string, unknown>>;
  reload: () => Promise<void>;
};

function newDrop(n: number): Drop {
  return {
    id: `drop-${Date.now().toString(36)}`,
    title: `New drop ${n}`,
    species: "beef",
    farmId: FARMS[0]?.id || "",
    processorId: PROCESSORS[0]?.id || "",
    orderBy: "",
    pickupOn: "",
    pickupIsEstimate: true,
    packagedLb: 465,
    committedLb: 0,
    fillFloorLb: 350,
    familyBoxesSold: 0,
    restaurantLb: 0,
    groceryLb: 0,
    status: "filling",
    remainingBoxes: 0,
    ageDays: 14,
    cutPackDays: 7,
  };
}

export function DeskCatalog({ overlay, post, reload }: Props) {
  const [prices, setPrices] = useState<NonNullable<CatalogOverlay["prices"]>>(overlay.prices || {});
  const [drops, setDrops] = useState<Drop[]>(withOverlay(overlay).drops);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [dirty, setDirty] = useState(false);

  const setPrice = (id: string, patch: { price?: number; hidden?: boolean }) => {
    setPrices((p) => ({ ...p, [id]: { ...p[id], ...patch } }));
    setDirty(true);
  };
  const setDrop = (i: number, patch: Partial<Drop>) => {
    setDrops((d) => d.map((x, j) => (j === i ? { ...x, ...patch } : x)));
    setDirty(true);
  };

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await post({ action: "catalog", catalog: { prices, drops } });
      await reload();
      setDirty(false);
      setMsg("Saved. The site shows it now.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section">
      <h2>What is for sale</h2>
      <p className="muted">
        These are the prices people see before they reserve. They are targets: each buyer still gets a final price to confirm before paying. A price of 0 shows as “interest list” or “quoted”.
      </p>
      <table className="table">
        <thead><tr><th>Box</th><th>About</th><th>Price shown ($)</th><th>On the site</th></tr></thead>
        <tbody>
          {PRODUCTS.map((p) => (
            <tr key={p.id} style={prices[p.id]?.hidden ? { opacity: 0.5 } : undefined}>
              <td>{p.name}<br /><span className="muted">{SPECIES.find((s) => s.id === p.species)?.label}</span></td>
              <td>{p.pounds}</td>
              <td>
                <input
                  type="number" min="0" step="1" style={{ maxWidth: 120 }} aria-label={`Price of ${p.name}`}
                  value={prices[p.id]?.price ?? p.price}
                  onChange={(e) => setPrice(p.id, { price: Number(e.target.value) })}
                />
              </td>
              <td>
                <label style={{ margin: 0 }}>
                  <input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={!prices[p.id]?.hidden} onChange={(e) => setPrice(p.id, { hidden: !e.target.checked })} />
                  Shown
                </label>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{ marginTop: 28 }}>Drops</h3>
      <p className="muted">A drop is one animal people can reserve from: when orders close, when it should be ready, and how many pounds it needs before it goes to the plant. Set a drop to “closed” to take it off the site.</p>
      <div className="grid">
        {drops.map((d, i) => (
          <article className="card" key={d.id}>
            <label>Name<input value={d.title} onChange={(e) => setDrop(i, { title: e.target.value })} /></label>
            <label>Meat
              <select value={d.species} onChange={(e) => setDrop(i, { species: e.target.value as Drop["species"] })}>
                {SPECIES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <label>Farm shown
              <select value={d.farmId} onChange={(e) => setDrop(i, { farmId: e.target.value })}>
                <option value="">Not named yet</option>
                {FARMS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </label>
            <label>Plant shown
              <select value={d.processorId} onChange={(e) => setDrop(i, { processorId: e.target.value })}>
                <option value="">Not named yet</option>
                {PROCESSORS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label>Order by<input type="date" value={d.orderBy} onChange={(e) => setDrop(i, { orderBy: e.target.value })} /></label>
            <label>Ready date<input type="date" value={d.pickupOn} onChange={(e) => setDrop(i, { pickupOn: e.target.value })} /></label>
            <label style={{ fontSize: ".9rem" }}>
              <input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={d.pickupIsEstimate} onChange={(e) => setDrop(i, { pickupIsEstimate: e.target.checked })} />
              Ready date is an estimate
            </label>
            <label>Packaged pounds expected<input type="number" min="0" value={d.packagedLb} onChange={(e) => setDrop(i, { packagedLb: Number(e.target.value) })} /></label>
            <label>Pounds reserved before it goes to the plant<input type="number" min="1" value={d.fillFloorLb} onChange={(e) => setDrop(i, { fillFloorLb: Number(e.target.value) })} /></label>
            <label>Status
              <select value={d.status} onChange={(e) => setDrop(i, { status: e.target.value as Drop["status"] })}>
                {DROP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </article>
        ))}
      </div>
      <div className="row">
        <button className="btn ghost" type="button" onClick={() => { setDrops((d) => [...d, newDrop(d.length + 1)]); setDirty(true); }}>Add a drop</button>
        <button className="btn" type="button" onClick={save} disabled={busy || !dirty}>{busy ? "Saving…" : "Save prices and drops"}</button>
      </div>
      {msg && <p className="notice" style={{ marginTop: 12 }}>{msg}</p>}
      <p className="muted">
        Farm and plant names come from the public farm profiles, which stay in code because nothing is published about a farm until the rancher confirms it in writing. Tell an agent to add one.
      </p>
    </section>
  );
}
