import { CLOCK, readyCopy } from "@/lib/timing";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/how", "How a Beef Drop Works", "How a local beef drop fills, how long aging and packing take, and when you pick up.");

export default function HowPage() {
  return (
    <main className="section">
      <p className="eyebrow">The clock, said plainly</p>
      <h1>We do not harvest a steer for one eighth.</h1>
      <p className="lede">{readyCopy()}</p>
      <ol className="lede">
        <li>You join the list for a box. No harvest yet, and nothing to pay.</li>
        <li>The drop fills to {CLOCK.fillFloorLb} reserved pounds — families, kitchens, and grocery together. If it does not fill, the date moves or the rancher decides whether to go ahead.</li>
        <li>Harvest date is set. You get word: the clock started.</li>
        <li>About {CLOCK.ageDays} days aging, then {CLOCK.cutPackFreezeDays} days to cut, pack, freeze.</li>
        <li>Ready at the plant. Pick it up, or have it held (we are planning on {CLOCK.holdGraceDays} days grace).</li>
      </ol>
      <div className="grid" style={{ marginTop: 28 }}>
        <article className="card">
          <h3>If it is slow to fill</h3>
          <p>The pickup date slides. You can wait, switch drops, or cancel. Better that than harvest an unsold animal.</p>
        </article>
        <article className="card">
          <h3>Storage is a cost</h3>
          <p>After the grace window, storage costs money. Our estimate is about ${CLOCK.storagePerWeek} a week until the plant gives a real number. Pickup is at the plant; delivery is not offered.</p>
        </article>
        <article className="card">
          <h3>Grocery stores</h3>
          <p>State-inspected beef can go to Georgia stores. A cooler case taking ground and stew is how an eighth becomes a full steer. Interstate shelves need USDA — later.</p>
        </article>
      </div>
    </main>
  );
}
