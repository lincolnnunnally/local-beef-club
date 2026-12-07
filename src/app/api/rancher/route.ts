import { fail, ok, readJson, str } from "@/lib/api";
import { rpc } from "@/lib/db";
import { publicUrl } from "@/lib/mail";
import { serverKey } from "@/lib/sales";
import { stripe, stripeReady } from "@/lib/stripe";
import { TERMS_VERSION } from "@/lib/terms";

export const dynamic = "force-dynamic";

// The rancher's private link. POST { action: get | agree | stripe, token }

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
};

type Ctx = { id: string; email: string | null; name: string; farm_name: string | null; account: string | null; agreed: boolean } | null;

/** Ask Stripe whether the rancher finished setting up, and remember the answer. */
async function refreshStripe(token: string) {
  if (!stripeReady() || !serverKey()) return;
  const ctx = await rpc<Ctx>("lbc_server_rancher_ctx", { k: serverKey(), p_tok: token }).catch(() => null);
  if (!ctx?.account) return;
  const acct = await stripe<{ charges_enabled: boolean; details_submitted: boolean }>("GET", `accounts/${ctx.account}`);
  await rpc("lbc_server_rancher_stripe", {
    k: serverKey(),
    p_farmer: ctx.id,
    p_account: ctx.account,
    p_ready: Boolean(acct.charges_enabled && acct.details_submitted),
  });
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("Send the form again.");
  const token = str(body.token);
  const action = str(body.action);
  if (token.length < 32) return fail("That link is not valid.", 404);

  try {
    if (action === "get") {
      let rancher = await rpc<Rancher | null>("lbc_rancher", { p_tok: token });
      if (!rancher) return fail("That link is not valid any more. Ask Local Beef Club for a new one.", 404);
      if (rancher.has_stripe && !rancher.stripe_ready) {
        await refreshStripe(token).catch(() => null);
        rancher = (await rpc<Rancher | null>("lbc_rancher", { p_tok: token })) || rancher;
      }
      return ok({ rancher, cardReady: Boolean(rancher.card_open && stripeReady() && serverKey()), termsVersion: TERMS_VERSION });
    }

    if (action === "agree") {
      await rpc("lbc_rancher_agree", { p_tok: token, p_name: str(body.name), p_address: str(body.address), p_version: TERMS_VERSION });
      return ok();
    }

    if (action === "stripe") {
      if (!stripeReady() || !serverKey()) return fail("Card payment is not open yet.", 409);
      const ctx = await rpc<Ctx>("lbc_server_rancher_ctx", { k: serverKey(), p_tok: token });
      if (!ctx) return fail("That link is not valid any more.", 404);
      if (!ctx.agreed) return fail("Accept the seller terms first.");
      let account = ctx.account;
      if (!account) {
        // A Standard account: the rancher owns it, sees every payment, and is the merchant on the buyer's statement.
        const created = await stripe<{ id: string }>("POST", "accounts", {
          type: "standard",
          country: "US",
          email: ctx.email || undefined,
          "business_profile[name]": ctx.farm_name || ctx.name,
          "metadata[lbc_farmer]": ctx.id,
        });
        account = created.id;
        await rpc("lbc_server_rancher_stripe", { k: serverKey(), p_farmer: ctx.id, p_account: account, p_ready: false });
      }
      const back = `${publicUrl()}/rancher/${token}`;
      const link = await stripe<{ url: string }>("POST", "account_links", {
        account,
        type: "account_onboarding",
        refresh_url: back,
        return_url: back,
      });
      return ok({ url: link.url });
    }
  } catch (err) {
    return fail(err instanceof Error ? err.message : "That did not work. Try again.", 422);
  }
  return fail("Unknown action.");
}
