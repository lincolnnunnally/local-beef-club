"use client";

import { useParams } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { SELLER_TERMS } from "@/lib/terms";

// The rancher's private page: read and accept the seller terms, then connect the account card payments go to.

type Rancher = {
  name: string;
  farm_name: string | null;
  address: string | null;
  agreed_at: string | null;
  agreed_name: string | null;
  terms_version: string | null;
  has_stripe: boolean;
  stripe_ready: boolean;
  card_open: boolean;
  fee_bps: number | null;
  deal_note: string | null;
};

export default function RancherPage() {
  const token = String(useParams().token || "");
  const [rancher, setRancher] = useState<Rancher | null>(null);
  const [cardReady, setCardReady] = useState(false);
  const [error, setError] = useState("");
  const [gone, setGone] = useState("");
  const [busy, setBusy] = useState(false);

  const post = useCallback(
    async (body: Record<string, unknown>) => {
      const res = await fetch("/api/rancher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, token }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.message || "That did not work. Try again.");
      return json;
    },
    [token],
  );

  const load = useCallback(async () => {
    try {
      const json = await post({ action: "get" });
      setRancher(json.rancher);
      setCardReady(Boolean(json.cardReady));
    } catch (err) {
      setGone(err instanceof Error ? err.message : "That link is not valid.");
    }
  }, [post]);

  useEffect(() => {
    load();
  }, [load]);

  async function agree(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      await post({ action: "agree", name: f.get("name"), address: f.get("address") });
      await load();
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function connect() {
    setBusy(true);
    setError("");
    try {
      const json = await post({ action: "stripe" });
      window.location.href = json.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "That did not work. Try again.");
      setBusy(false);
    }
  }

  if (gone) {
    return (
      <main className="section">
        <p className="eyebrow">Seller page</p>
        <h1>We could not open that.</h1>
        <p className="notice" role="alert">{gone}</p>
      </main>
    );
  }
  if (!rancher) {
    return (
      <main className="section">
        <p className="eyebrow">Seller page</p>
        <p className="muted">Loading…</p>
      </main>
    );
  }

  return (
    <main className="section">
      <p className="eyebrow">Seller page · {rancher.farm_name || rancher.name}</p>
      <h1>{rancher.agreed_at ? "You are set up to sell." : "Selling through Local Beef Club."}</h1>
      {error && <p className="notice" role="alert">{error}</p>}

      {rancher.agreed_at && (
        <div className="grid" style={{ marginBottom: 24 }}>
          <article className="card">
            <h3><span className="dot green" />Terms accepted</h3>
            <p>{rancher.agreed_name} on {new Date(rancher.agreed_at).toLocaleDateString()}.</p>
            <p className="muted">{rancher.address}</p>
          </article>
          <article className="card">
            <h3><span className={`dot ${rancher.stripe_ready ? "green" : "yellow"}`} />Card payments</h3>
            {rancher.stripe_ready ? (
              <p>Connected. When a buyer pays by card the money goes to your Stripe account, less the Club's commission.</p>
            ) : cardReady ? (
              <>
                <p>
                  Connect a Stripe account in your farm's name. It is yours: you see every payment, and the money goes to your bank.
                </p>
                <button className="btn" type="button" onClick={connect} disabled={busy}>
                  {rancher.has_stripe ? "Finish setting up Stripe" : "Connect Stripe"}
                </button>
              </>
            ) : (
              <p>Not open yet. Until it is, buyers pay you directly by check or cash and you tell us when they have.</p>
            )}
          </article>
        </div>
      )}

      {(rancher.fee_bps !== null || rancher.deal_note) && (
        <article className="card" style={{ marginBottom: 24, maxWidth: 720 }}>
          <h3>What we agreed</h3>
          {rancher.fee_bps !== null && <p>The Club's commission is {rancher.fee_bps / 100}% of each sale.</p>}
          {rancher.deal_note && <p style={{ whiteSpace: "pre-wrap" }}>{rancher.deal_note}</p>}
          <p className="muted">If this is not what we agreed, tell us before you accept.</p>
        </article>
      )}

      <section>
        <h2>Seller terms</h2>
        <div className="grid">
          {SELLER_TERMS.map((t, i) => (
            <article className="card" key={t.title}>
              <h3>{i + 1}. {t.title}</h3>
              <p>{t.text}</p>
            </article>
          ))}
        </div>
      </section>

      {!rancher.agreed_at && (
        <section className="section">
          <form className="card" onSubmit={agree} style={{ maxWidth: 560 }}>
            <h2>Accept the terms</h2>
            <label>Your full name<input name="name" autoComplete="name" required minLength={3} /></label>
            <label>Farm mailing address<textarea name="address" required minLength={8} defaultValue={rancher.address || ""} /></label>
            <p className="muted">Your name and address go on the record of each sale, as the seller.</p>
            <button className="btn" type="submit" disabled={busy} style={{ marginTop: 12 }}>I accept these terms</button>
          </form>
        </section>
      )}
    </main>
  );
}
