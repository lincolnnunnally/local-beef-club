import Link from "next/link";
import { practiceLabels } from "@/lib/catalog";
import { liveCatalog } from "@/lib/live-catalog";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/farms", "Farms and Processors", "The farms and processors behind Local Beef Club, and what each one has confirmed so far.");

// Always fresh: farms and plants are edited on the desk.
export const dynamic = "force-dynamic";

export default async function FarmsPage() {
  const { farms: FARMS, processors: PROCESSORS } = await liveCatalog();
  return (
    <main className="section">
      <p className="eyebrow">Know the farm</p>
      <h1>Who raised it, and where it was cut.</h1>
      <p className="lede">Filters on the shop are only as honest as these profiles. Nothing about how a farm raises its animals is shown until the farmer confirms it.</p>
      <div className="grid">
        {FARMS.map((f) => (
          <article className="card" key={f.id}>
            {f.milesFromVidalia > 0 && <p className="eyebrow">{f.milesFromVidalia} miles from Vidalia</p>}
            <h2>{f.name}</h2>
            <p>{f.area}</p>
            <p>{f.story}</p>
            {f.confirmed && <div>
              {practiceLabels(f.practices).map((t) => (
                <span className="tag" key={t}>{t}</span>
              ))}
            </div>}
            {!f.confirmed && <p className="notice">Not confirmed yet. Raising practices will be listed once the farmer confirms them.</p>}
          </article>
        ))}
        {PROCESSORS.map((p) => (
          <article className="card" key={p.id}>
            <p className="eyebrow">Processor</p>
            <h2>{p.name}</h2>
            <p>{p.city}</p>
            <p>{p.inspection}</p>
            {p.confirmed ? <p>Pickup at the plant: {p.pickup ? "yes" : "no"}. Hold frozen: {p.holdFrozen ? "yes" : "no"}.</p> : <p className="notice">Not confirmed yet.</p>}
            <p className="muted">{p.notes}</p>
            <Link className="btn ghost" href="/how">Why we keep meat here</Link>
          </article>
        ))}
      </div>
    </main>
  );
}
