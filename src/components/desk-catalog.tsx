"use client";

import { useState } from "react";
import {
  AUDIENCES, DROP_STATUSES, FARMS, KIND_LABEL, PRACTICE_KEYS, PROCESSORS, PRODUCTS, PRODUCT_KINDS, SPECIES, withOverlay,
  type CatalogOverlay, type Drop, type Farm, type Processor, type Product,
} from "@/lib/catalog";

// Everything the site sells and shows, run from the desk: boxes and their prices, drops, farms and plants.
// Saved as one overlay on top of src/lib/catalog.ts; the shop, order form, drops and farms pages read it.

type Props = {
  overlay: CatalogOverlay;
  post: (body: Record<string, unknown>) => Promise<Record<string, unknown>>;
  reload: () => Promise<void>;
};

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
const inCode = (list: Array<{ id: string }>, id: string) => list.some((x) => x.id === id);
const lines = (s: string) => s.split(/[\n,]/).map((x) => x.trim()).filter(Boolean);

export function DeskCatalog({ overlay, post, reload }: Props) {
  const start = withOverlay(overlay);
  const [prices, setPrices] = useState<NonNullable<CatalogOverlay["prices"]>>(overlay.prices || {});
  const [products, setProducts] = useState<Product[]>(start.allProducts);
  const [drops, setDrops] = useState<Drop[]>(start.drops);
  const [farms, setFarms] = useState<Farm[]>(start.farms);
  const [plants, setPlants] = useState<Processor[]>(start.processors);
  const [open, setOpen] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [dirty, setDirty] = useState(false);

  const touch = () => { setDirty(true); setMsg(""); };
  const setPrice = (id: string, patch: { price?: number; hidden?: boolean }) => { setPrices((p) => ({ ...p, [id]: { ...p[id], ...patch } })); touch(); };
  const setProduct = (id: string, patch: Partial<Product>) => { setProducts((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x))); touch(); };
  const setDrop = (id: string, patch: Partial<Drop>) => { setDrops((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x))); touch(); };
  const setFarm = (id: string, patch: Partial<Farm>) => { setFarms((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x))); touch(); };
  const setPlant = (id: string, patch: Partial<Processor>) => { setPlants((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x))); touch(); };

  function addProduct() {
    const id = uid("box");
    setProducts((l) => [...l, { id, name: "New box", species: "beef", estLb: 20, kind: "family", audience: ["family"], pounds: "About 20 lb", price: 0, priceNote: "", blurb: "", contents: [] }]);
    setOpen(id);
    touch();
  }
  function addFarm() {
    const id = uid("farm");
    setFarms((l) => [...l, {
      id, name: "New farm", area: "", milesFromVidalia: 0, story: "",
      practices: { grassFed: false, grassFinished: false, pastureRaised: false, rotationalGrazing: false, organicCertified: false, noRoutineAntibiotics: false, noHormones: false },
      animals: ["Beef"], processorId: plants[0]?.id || "", confirmed: false,
    }]);
    touch();
  }
  function addPlant() {
    setPlants((l) => [...l, { id: uid("plant"), name: "New plant", city: "", inspection: "Georgia state-inspected", species: ["Cattle"], pickup: true, holdFrozen: true, notes: "", confirmed: false }]);
    touch();
  }
  function addDrop() {
    setDrops((l) => [...l, {
      id: uid("drop"), title: `New drop ${l.length + 1}`, species: "beef", farmId: farms[0]?.id || "", processorId: plants[0]?.id || "",
      orderBy: "", pickupOn: "", pickupIsEstimate: true, packagedLb: 465, committedLb: 0, fillFloorLb: 350, familyBoxesSold: 0,
      restaurantLb: 0, groceryLb: 0, status: "filling", remainingBoxes: 0, ageDays: 14, cutPackDays: 7,
    }]);
    touch();
  }

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await post({ action: "catalog", catalog: { prices, products, drops, farms, processors: plants } });
      await reload();
      setDirty(false);
      setMsg("Saved. The site shows it now.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  const saveBar = (
    <div className="row">
      <button className="btn" type="button" onClick={save} disabled={busy || !dirty}>{busy ? "Saving…" : dirty ? "Save changes" : "Saved"}</button>
      {msg && <span className="notice" style={{ padding: "8px 12px" }}>{msg}</span>}
    </div>
  );

  return (
    <section className="section">
      <h2>What is for sale</h2>
      <p className="muted">
        The prices people see before they reserve. They are targets: each buyer still gets a final price to confirm before paying. A price of 0 shows as “interest list” or “quoted”. Nothing changes on the site until you press Save.
      </p>
      <table className="table">
        <thead><tr><th>Box</th><th>About</th><th>Price shown ($)</th><th>Per lb</th><th>On the site</th><th /></tr></thead>
        <tbody>
          {products.map((p) => {
            const price = prices[p.id]?.price ?? p.price;
            return (
              <tr key={p.id} style={prices[p.id]?.hidden ? { opacity: 0.5 } : undefined}>
                <td>{p.name}<br /><span className="muted">{SPECIES.find((s) => s.id === p.species)?.label} · {KIND_LABEL[p.kind]}</span></td>
                <td>{p.pounds}</td>
                <td><input type="number" min="0" step="1" style={{ maxWidth: 120 }} aria-label={`Price of ${p.name}`} value={price} onChange={(e) => setPrice(p.id, { price: Number(e.target.value) })} /></td>
                <td>{price && p.estLb ? `$${(price / p.estLb).toFixed(2)}` : ""}</td>
                <td>
                  <label style={{ margin: 0 }}>
                    <input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={!prices[p.id]?.hidden} onChange={(e) => setPrice(p.id, { hidden: !e.target.checked })} />
                    Shown
                  </label>
                </td>
                <td><button className="btn ghost" type="button" onClick={() => setOpen(open === p.id ? "" : p.id)}>{open === p.id ? "Close" : "Edit"}</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {products.filter((p) => p.id === open).map((p) => (
        <article className="card" key={p.id} style={{ marginTop: 12 }}>
          <h3>Edit {p.name}</h3>
          <div className="grid">
            <label>Name<input value={p.name} onChange={(e) => setProduct(p.id, { name: e.target.value })} /></label>
            <label>Meat
              <select value={p.species} onChange={(e) => setProduct(p.id, { species: e.target.value as Product["species"] })}>
                {SPECIES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <label>Kind
              <select value={p.kind} onChange={(e) => setProduct(p.id, { kind: e.target.value as Product["kind"] })}>
                {PRODUCT_KINDS.map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
              </select>
            </label>
            <label>Pounds, as shown<input value={p.pounds} placeholder="About 20 lb" onChange={(e) => setProduct(p.id, { pounds: e.target.value })} /></label>
            <label>Pounds, as a number (0 = quoted by the pound)<input type="number" min="0" value={p.estLb} onChange={(e) => setProduct(p.id, { estLb: Number(e.target.value) })} /></label>
            <label>Note under the price<input value={p.priceNote} onChange={(e) => setProduct(p.id, { priceNote: e.target.value })} /></label>
          </div>
          <label>One-line description<input value={p.blurb} onChange={(e) => setProduct(p.id, { blurb: e.target.value })} /></label>
          <label>What is in it (one per line)<textarea value={p.contents.join("\n")} onChange={(e) => setProduct(p.id, { contents: lines(e.target.value) })} /></label>
          <p style={{ marginBottom: 4 }}>Who it is for</p>
          {AUDIENCES.map((a) => (
            <label key={a} style={{ display: "inline-block", marginRight: 14 }}>
              <input type="checkbox" style={{ width: "auto", marginRight: 6 }} checked={p.audience.includes(a)} onChange={(e) => setProduct(p.id, { audience: e.target.checked ? [...p.audience, a] : p.audience.filter((x) => x !== a) })} />
              {a}
            </label>
          ))}
          {!inCode(PRODUCTS, p.id) && (
            <div className="row"><button className="btn ghost" type="button" onClick={() => { setProducts((l) => l.filter((x) => x.id !== p.id)); setOpen(""); touch(); }}>Remove this box</button></div>
          )}
        </article>
      ))}
      <div className="row"><button className="btn ghost" type="button" onClick={addProduct}>Add a box or product</button></div>
      {saveBar}

      <h3 style={{ marginTop: 32 }}>Drops</h3>
      <p className="muted">A drop is one animal people can reserve from: when orders close, when it should be ready, and how many pounds it needs before it goes to the plant. Set a drop to “closed” to take it off the order form.</p>
      <div className="grid">
        {drops.map((d) => (
          <article className="card" key={d.id}>
            <label>Name<input value={d.title} onChange={(e) => setDrop(d.id, { title: e.target.value })} /></label>
            <label>Meat
              <select value={d.species} onChange={(e) => setDrop(d.id, { species: e.target.value as Drop["species"] })}>
                {SPECIES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <label>Farm shown
              <select value={d.farmId} onChange={(e) => setDrop(d.id, { farmId: e.target.value })}>
                <option value="">Not named yet</option>
                {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </label>
            <label>Plant shown
              <select value={d.processorId} onChange={(e) => setDrop(d.id, { processorId: e.target.value })}>
                <option value="">Not named yet</option>
                {plants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label>Order by<input type="date" value={d.orderBy} onChange={(e) => setDrop(d.id, { orderBy: e.target.value })} /></label>
            <label>Ready date<input type="date" value={d.pickupOn} onChange={(e) => setDrop(d.id, { pickupOn: e.target.value })} /></label>
            <label style={{ fontSize: ".9rem" }}>
              <input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={d.pickupIsEstimate} onChange={(e) => setDrop(d.id, { pickupIsEstimate: e.target.checked })} />
              Ready date is an estimate
            </label>
            <label>Packaged pounds expected<input type="number" min="0" value={d.packagedLb} onChange={(e) => setDrop(d.id, { packagedLb: Number(e.target.value) })} /></label>
            <label>Pounds reserved before it goes to the plant<input type="number" min="1" value={d.fillFloorLb} onChange={(e) => setDrop(d.id, { fillFloorLb: Number(e.target.value) })} /></label>
            <label>Status
              <select value={d.status} onChange={(e) => setDrop(d.id, { status: e.target.value as Drop["status"] })}>
                {DROP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <button className="btn ghost" type="button" style={{ marginTop: 12 }} onClick={() => { if (window.confirm(`Remove ${d.title}? Reservations already on it stay on the desk.`)) { setDrops((l) => l.filter((x) => x.id !== d.id)); touch(); } }}>Remove drop</button>
          </article>
        ))}
      </div>
      <div className="row"><button className="btn ghost" type="button" onClick={addDrop}>Add a drop</button></div>
      {saveBar}

      <h3 style={{ marginTop: 32 }}>Farms on the site</h3>
      <p className="muted">
        The public profile on the Farms page. Tick only the practices the rancher has confirmed to you, and tick “Confirmed by the rancher” once he has; until then the page says it is not confirmed and hides the practices. This is separate from the rancher’s seller record below.
      </p>
      <div className="grid">
        {farms.map((f) => (
          <article className="card" key={f.id}>
            <label>Farm name<input value={f.name} onChange={(e) => setFarm(f.id, { name: e.target.value })} /></label>
            <label>Area<input value={f.area} placeholder="Swainsboro area" onChange={(e) => setFarm(f.id, { area: e.target.value })} /></label>
            <label>Miles from Vidalia<input type="number" min="0" value={f.milesFromVidalia} onChange={(e) => setFarm(f.id, { milesFromVidalia: Number(e.target.value) })} /></label>
            <label>Their story, in their words<textarea value={f.story} onChange={(e) => setFarm(f.id, { story: e.target.value })} /></label>
            <label>Raises (one per line)<input value={f.animals.join(", ")} onChange={(e) => setFarm(f.id, { animals: lines(e.target.value) })} /></label>
            <label>Plant they use
              <select value={f.processorId} onChange={(e) => setFarm(f.id, { processorId: e.target.value })}>
                <option value="">Not set</option>
                {plants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            {PRACTICE_KEYS.map((k) => (
              <label key={k.key} style={{ margin: "6px 0", fontSize: ".9rem" }}>
                <input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={f.practices[k.key]} onChange={(e) => setFarm(f.id, { practices: { ...f.practices, [k.key]: e.target.checked } })} />
                {k.label}
              </label>
            ))}
            <label style={{ marginTop: 10 }}>
              <input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={f.confirmed} onChange={(e) => setFarm(f.id, { confirmed: e.target.checked })} />
              Confirmed by the rancher
            </label>
            {!inCode(FARMS, f.id) && <button className="btn ghost" type="button" style={{ marginTop: 12 }} onClick={() => { setFarms((l) => l.filter((x) => x.id !== f.id)); touch(); }}>Remove farm</button>}
          </article>
        ))}
      </div>
      <div className="row"><button className="btn ghost" type="button" onClick={addFarm}>Add a farm</button></div>

      <h3 style={{ marginTop: 32 }}>Plants on the site</h3>
      <div className="grid">
        {plants.map((p) => (
          <article className="card" key={p.id}>
            <label>Plant name<input value={p.name} onChange={(e) => setPlant(p.id, { name: e.target.value })} /></label>
            <label>City<input value={p.city} onChange={(e) => setPlant(p.id, { city: e.target.value })} /></label>
            <label>Inspection, as shown<input value={p.inspection} placeholder="Georgia state-inspected, Est. 53" onChange={(e) => setPlant(p.id, { inspection: e.target.value })} /></label>
            <label style={{ fontSize: ".9rem" }}><input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={p.pickup} onChange={(e) => setPlant(p.id, { pickup: e.target.checked })} />Buyers can pick up there</label>
            <label style={{ fontSize: ".9rem" }}><input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={p.holdFrozen} onChange={(e) => setPlant(p.id, { holdFrozen: e.target.checked })} />Holds boxes frozen</label>
            <label style={{ fontSize: ".9rem" }}><input type="checkbox" style={{ width: "auto", marginRight: 8 }} checked={p.confirmed} onChange={(e) => setPlant(p.id, { confirmed: e.target.checked })} />Confirmed by the plant</label>
            <label>Notes shown on the site<textarea value={p.notes} onChange={(e) => setPlant(p.id, { notes: e.target.value })} /></label>
            {!inCode(PROCESSORS, p.id) && <button className="btn ghost" type="button" style={{ marginTop: 12 }} onClick={() => { setPlants((l) => l.filter((x) => x.id !== p.id)); touch(); }}>Remove plant</button>}
          </article>
        ))}
      </div>
      <div className="row"><button className="btn ghost" type="button" onClick={addPlant}>Add a plant</button></div>
      {saveBar}
    </section>
  );
}
