import Link from "next/link";
import { SPECIES, readyDate } from "@/lib/catalog";
import { liveCatalog } from "@/lib/live-catalog";
import { publicCounts } from "@/lib/db";
import { CLOCK, readyCopy } from "@/lib/timing";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/drops", "Upcoming Local Beef Drops", "See how full the next local beef drop is and how the ready date gets set. Pork, chicken and lamb lists are open too.");

// Always fresh: the desk changes drops, and a cached page kept showing the old list.
export const dynamic = "force-dynamic";

export default async function DropsPage() {
  const counts = await publicCounts();
  const { drops: DROPS, farms, processors } = await liveCatalog();
  const openSpecies = new Set(DROPS.filter((d) => d.status !== "closed").map((d) => d.species));
  return (
    <main className="section">
      <p className="eyebrow">Fill first. Then the clock.</p>
      <h1>Upcoming beef drops.</h1>
      <p className="lede">{readyCopy()}</p>
      {DROPS.map((d) => {
        const farm = farms.find((f) => f.id === d.farmId);
        const proc = processors.find((x) => x.id === d.processorId);
        const live = counts.drops[d.id];
        const committed = Math.round(d.committedLb + (live?.lb || 0));
        const fillPct = Math.min(100, Math.round((committed / d.fillFloorLb) * 100));
        const harvestReady = committed >= d.fillFloorLb;
        return (
          <article className="card" key={d.id} style={{ marginBottom: 16 }}>
            <p className="eyebrow">{d.status}</p>
            <h2>{d.title}</h2>
            {farm && <p>{farm.confirmed ? `Raised at ${farm.name}.` : `Farm we hope to start with: ${farm.name} (not confirmed yet).`}</p>}
            {proc && <p>{proc.confirmed ? `Cut and frozen at ${proc.name}.` : `Plant we hope to use: ${proc.name} (not confirmed yet).`}</p>}
            <p>
              {readyDate(d) ? <>Ready date <strong>{readyDate(d)}</strong>{d.pickupIsEstimate ? " (an estimate)." : "."}</> : <>Ready date: <strong>set when the drop fills.</strong></>}
            </p>
            <p>
              <span className={`dot ${harvestReady ? "green" : "yellow"}`} />
              {committed} of {d.fillFloorLb} lb asked for so far ({fillPct}%){live ? ` across ${live.reservations} request${live.reservations === 1 ? "" : "s"}` : ""}. Harvest clock starts at {d.fillFloorLb} lb.
            </p>
            <div className="meter" aria-hidden="true"><span style={{ width: `${fillPct}%` }} /></div>
            <p className="muted">
              After fill: {d.ageDays} days age + {d.cutPackDays} days cut/pack. Planned hold at the plant: {CLOCK.holdGraceDays} days.
            </p>
            <div className="row">
              <Link className="btn" href={`/order?drop=${d.id}`}>Join the list for this drop</Link>
              <Link className="btn ghost" href="/how">Read the clock</Link>
            </div>
          </article>
        );
      })}
      <section className="section">
        <p className="eyebrow">Next up, when a farm signs on</p>
        <div className="grid">
          {SPECIES.filter((sp) => !openSpecies.has(sp.id)).map((sp) => {
            const waiting = counts.species[sp.id] || 0;
            return (
              <article className="card" key={sp.id}>
                <h3>{sp.label}</h3>
                <p className="muted">{sp.note}</p>
                <p>{waiting ? `${waiting} neighbor${waiting === 1 ? "" : "s"} on the list.` : "Be the first on the list."}</p>
                <div className="row">
                  <Link className="btn" href={`/shop?species=${sp.id}`}>Join the {sp.label.toLowerCase()} list</Link>
                  <Link className="btn ghost" href="/sell">Raise {sp.label.toLowerCase()}?</Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
