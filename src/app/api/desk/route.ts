import { cookies } from "next/headers";
import { DESK_COOKIE, deskToken, fail, ok, readJson, str } from "@/lib/api";
import { rpc } from "@/lib/db";
import { publicUrl, sendEmail } from "@/lib/mail";
import { money } from "@/lib/sales";
import { catalogOverlay } from "@/lib/live-catalog";
import { feeBps } from "@/lib/stripe";

export const dynamic = "force-dynamic";

// GET: everything the desk shows. POST { action }: login | logout | update | password,
// and for the sale itself: gate | lot | farmer-link | quote | paid-offline | pickup | catalog | deal.

export async function GET() {
  const tok = await deskToken();
  if (!tok) return fail("Sign in to the desk.", 401);
  try {
    const data = await rpc<{ reservations: unknown[]; farmers: unknown[] }>("lbc_desk_data", { tok });
    return ok({ ...data, catalog: await catalogOverlay(), defaultFeeBps: feeBps() });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Could not load the desk.", 401);
  }
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("Send a JSON body.");
  const action = str(body.action);
  const jar = await cookies();

  if (action === "login") {
    const tok = await rpc<string | null>("lbc_desk_login", { pw: str(body.password) }).catch(() => null);
    if (!tok) return fail("That password did not match.", 401);
    jar.set(DESK_COOKIE, tok, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return ok();
  }

  const tok = await deskToken();
  if (!tok) return fail("Sign in to the desk.", 401);

  try {
    if (action === "logout") {
      await rpc("lbc_desk_logout", { tok }).catch(() => null);
      jar.delete(DESK_COOKIE);
      return ok();
    }
    if (action === "update") {
      await rpc("lbc_desk_update", {
        tok,
        kind: str(body.kind),
        row_id: str(body.id),
        new_status: str(body.status),
        note: str(body.note),
      });
      // Telling the buyer the boxes are ready is part of marking them ready.
      if (str(body.kind) === "reservation" && str(body.status) === "ready" && str(body.notifyEmail)) {
        await sendEmail({
          to: [str(body.notifyEmail)],
          subject: `Ready for pickup: your Local Beef Club order ${str(body.id)}`,
          text: [
            `Hi ${str(body.notifyName) || "there"},`,
            "",
            `Your order ${str(body.id)} is packed, frozen and ready at ${str(body.plant) || "the plant"}.`,
            "",
            "Bring this email or your ticket number and a cooler. The boxes are released to you by name.",
            str(body.note) ? `\n${str(body.note)}` : "",
            "",
            `Local Beef Club · ${publicUrl()}`,
          ].join("\n"),
        });
      }
      return ok();
    }
    if (action === "catalog") {
      await rpc("lbc_desk_catalog", { tok, p: body.catalog || {} });
      return ok();
    }
    if (action === "deal") {
      const pct = str(body.percent);
      await rpc("lbc_desk_deal", { tok, farmer_id: str(body.id), p_bps: pct === "" ? null : Math.round(Number(pct) * 100), p_note: str(body.note) });
      return ok();
    }
    if (action === "gate") {
      await rpc("lbc_desk_gate", { tok, k: str(body.key), is_done: Boolean(body.done), n: str(body.note) });
      return ok();
    }
    if (action === "lot") {
      const id = await rpc<string>("lbc_desk_lot", { tok, p: body.lot || {} });
      return ok({ id });
    }
    if (action === "farmer-link") {
      const token = await rpc<string>("lbc_desk_farmer_link", { tok, farmer_id: str(body.id) });
      const link = `${publicUrl()}/rancher/${token}`;
      let emailed = false;
      if (str(body.email)) {
        const sent = await sendEmail({
          to: [str(body.email)],
          subject: "Local Beef Club: your seller page",
          text: [
            `Hi ${str(body.name) || "there"},`,
            "",
            "This is your private page with Local Beef Club. On it you can read and accept the seller terms and, if you want buyers to pay by card, connect the account the money goes to.",
            "",
            link,
            "",
            "Keep this link to yourself. If it gets lost, ask us for a new one.",
            "",
            `Local Beef Club · ${publicUrl()}`,
          ].join("\n"),
        });
        emailed = sent.ok;
      }
      return ok({ link, emailed });
    }
    if (action === "quote") {
      const cents = Math.round(Number(body.price) * 100);
      const token = await rpc<string>("lbc_desk_quote", {
        tok,
        row_id: str(body.id),
        p_lot: str(body.lotId),
        p_price_cents: cents,
        p_lb: Number(body.lb),
        p_boxes: Math.max(1, Math.floor(Number(body.boxes) || 1)),
      });
      const link = `${publicUrl()}/ticket/${str(body.id)}?k=${token}`;
      let emailed = false;
      if (str(body.email)) {
        const sent = await sendEmail({
          to: [str(body.email)],
          subject: `Your final price: Local Beef Club order ${str(body.id)}`,
          text: [
            `Hi ${str(body.name) || "there"},`,
            "",
            `The animal for your order ${str(body.id)} is set. Your final price is ${money(cents)} for about ${Math.round(Number(body.lb))} lb.`,
            "",
            "Open your order to see who raised it, where it is being cut, and to confirm:",
            link,
            "",
            "Nothing is charged until you confirm. If the price or the date does not work for you, reply to this email and we will cancel it.",
            "",
            `Local Beef Club · ${publicUrl()}`,
          ].join("\n"),
        });
        emailed = sent.ok;
      }
      return ok({ link, emailed });
    }
    if (action === "paid-offline") {
      await rpc("lbc_desk_paid_offline", { tok, row_id: str(body.id), p_cents: Math.round(Number(body.amount) * 100), p_method: str(body.method) || "check" });
      return ok();
    }
    if (action === "pickup") {
      await rpc("lbc_desk_pickup", { tok, row_id: str(body.id), who: str(body.who) });
      return ok();
    }
    if (action === "password") {
      await rpc("lbc_desk_set_password", { tok, new_pw: str(body.password) });
      return ok({ message: "Password changed. Other desk sessions were signed out." });
    }
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Desk action failed.", 400);
  }
  return fail("Unknown desk action.");
}
