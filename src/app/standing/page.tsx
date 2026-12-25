import Link from "next/link";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/standing", "Standing Orders", "Ask for the same box of local beef every drop, or about once a month.");

export default function StandingPage() {
  return (
    <main className="section">
      <p className="eyebrow">Set it once</p>
      <h1>Standing orders.</h1>
      <p className="lede">
        Same box, every drop or about once a month. We skip you if a drop is short. You can pause any time.
      </p>
      <div className="card">
        <p>Most households start with a Family Box or Ground Beef Box on every drop.</p>
        <Link className="btn" href="/order">Join the list for a standing order</Link>
      </div>
    </main>
  );
}
