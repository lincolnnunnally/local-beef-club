import Link from "next/link";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/gift", "Give a Local Beef Box", "Give a box of local beef that the recipient picks up at the processor.");

export default function GiftPage() {
  return (
    <main className="section">
      <p className="eyebrow">No melting boxes in the mail</p>
      <h1>Give a pickup, not a problem.</h1>
      <p className="lede">
        They get a date at the processor and a box with your name on the note. You do not ship ice across Georgia.
      </p>
      <Link className="btn" href="/order?product=gift">Join the list for a gift box</Link>
    </main>
  );
}
