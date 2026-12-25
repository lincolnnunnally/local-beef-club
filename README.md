# Local Beef Club

Vidalia / South Georgia farm-to-table beef drops.

Know your farmer. Know your food. Inspected processing. Pickup or hold at the processor.

This is the paid marketplace. **Plenty** is the pantry. Do not fold them together.

## Live intent

Host: `https://beef.unitedundergod.org` (Vercel project `local-beef-club`, git-linked to `main`; CNAME in Cloudflare).
The `*.vercel.app` addresses sit behind Vercel login; the custom domain is the public door.

## First partners to confirm

- Semiema Farms — Swainsboro area
- McLemore’s Abattoir — Vidalia, GA

Do not publish raising claims or processor prices as fact until those conversations are written down.

## What version 1 does

- Paths for family, ground-only, steaks, gifts, restaurants, venues
- Beef drops, plus pork, chicken, and lamb interest lists (no prices until a farm signs on)
- Filters on meat, box type, and audience
- Scheduled drop with deadline + estimated pickup date, live fill meter from real reservations
- Reserve form saved to the shared database, with an emailed confirmation (no card charge)
- `/sell`: farmers and ranchers tell us what they raise; lands on the desk
- Standing order flag
- Processor pickup / hold / short local run
- Operator desk (`/desk`, password) with per-animal math, every reservation and farm, status and notes

## Data

Shared Life Produces Life Supabase, `lbc_*` tables. See `db/migrations/20261119_lbc_core.sql`.
The app holds only the publishable key: tables have RLS on and no grants, and everything goes through
`lbc_*` SECURITY DEFINER functions. Desk sessions are tokens minted against a bcrypt password hash;
change the password from the desk.

Env on Vercel: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `RESEND_API_KEY` (send-only, emails.unitedundergod.org),
`RESEND_FROM`, `APP_PUBLIC_URL`, `SHARED_EMAIL_KEY` (the shared email service, used first; the Resend key is the backup). Optional `LBC_ALERT_EMAILS` (comma-separated) to get an email for every
new reservation and farm sign-up.

## The sale (built December 7, 2026; switched off until the desk checklist is ticked)

The Club is a broker: the rancher sells, the buyer picks up at the inspected plant, the Club takes orders,
keeps the records and earns a commission. See `docs/LICENSING.md`. The steps:

1. **Checklist** on the desk ("Before the first sale"). Five items open orders (broker registration filed,
   Food Safety's answer, business and bank, seller terms approved, plant confirmed); a sixth opens card
   payment. The database enforces them: with a box unticked the functions refuse, whatever the page shows.
2. **Rancher** gets a private link (`/rancher/<token>`), accepts the seller terms (`src/lib/terms.ts`) with
   name and mailing address, and can connect a Stripe account of his own.
3. **Lot**: one per animal (rancher, plant, establishment number, inspection, dates). Every sale points at its lot.
4. **Final price**: the desk sets price, pounds and boxes on a reservation; the buyer is emailed a private
   link (`/ticket/<id>?k=<token>`), sees seller, plant and price, gives an address and confirms.
   A Georgia state-inspected lot can only be confirmed with a Georgia address.
5. **Payment**: by card through Stripe Connect (a direct charge on the rancher's account, the Club's
   commission taken as the application fee, `LBC_FEE_BPS`, default 1000 = 10%), or the buyer pays the
   rancher directly and the desk records it. The Club never holds the buyer's money.
6. **Pickup**: desk marks ready (buyer is emailed), prints a pickup sheet per lot for the plant, marks picked up.
7. **Records**: "Download sale records (CSV)" on the desk has what a meat broker keeps (9 CFR 320.1).

Schema: `db/migrations/20261207_lbc_sales.sql`. Extra env: `LBC_SERVER_KEY` (set; lets the server record card
payments), and, only when Stripe is decided, `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`
(webhook URL `/api/stripe/webhook`, events `checkout.session.completed` and
`checkout.session.async_payment_succeeded`, on connected accounts).

Tested end to end on 2026-12-07 with test rows, paying "directly to the rancher". **The card path has never
run against Stripe** (there is no key yet). Before opening it, run it with Stripe test keys on a preview
deployment. Never make a live payment to test.

## Running it from the desk (no code change)

- **What is for sale**: boxes (add, edit, price, show or hide), drops, and the public farm and plant
  profiles are all set on the desk and saved as an overlay on `src/lib/catalog.ts`
  (`db/migrations/20261207b_lbc_catalog.sql`). The shop, order form and drops page read it.
- **A rancher's deal**: commission percent and a note of what was agreed, per rancher. He sees it on his
  private page before accepting the terms, and card payments take that percent.
- **Adding a customer or a rancher by hand**: fill in `/order` or `/sell` for them (linked from the desk).
- A farm or plant shows as "not confirmed yet" on the Farms and Drops pages, and a farm's practices stay hidden,
  until "Confirmed by the rancher" / "Confirmed by the plant" is ticked. A drop's ready date shows only once its
  status is harvest-set or later, or "Ready date is an estimate" is unticked (`readyDate` in `catalog.ts`). Tick only
  practices the rancher has confirmed.
- What to charge: `docs/PRICING.md` (research, 2026-12-07).
- Delivery is not offered or scheduled. Pickup is at the plant; delivering meat needs a license (`docs/LICENSING.md`).

## Running a drop

Drops, farms, processors, and products live in `src/lib/catalog.ts`. To open a pork, chicken, or lamb drop,
add a `Drop` with that `species`; the order form offers it automatically and the interest list stays for later buyers.

## What is not live yet

Orders and payment are built but closed (see "The sale"). Card payment also needs a Stripe account and has not been run against Stripe. Live-animal shares stay off (they need a Georgia livestock dealer license). Real inventory against a hanging carcass. Confirmed farm practices and processor prices.
