-- Local Beef Club: the sale itself. Additive to 20261119_lbc_core.sql; same rules
-- (RLS on, no grants, only SECURITY DEFINER functions are callable).
--
-- What this adds:
--   lbc_gates   the readiness checklist. Orders and payments stay refused in the database
--               until the owner ticks each item on the desk (docs/MARKETPLACE-LAUNCH.md).
--   lbc_lots    one row per animal: which rancher sold it, which plant cut it, when.
--               This is the traceability and the broker's transaction record (docs/LICENSING.md).
--   farmers     the rancher's own link, his acceptance of the seller terms, his Stripe account.
--   reservations the final price, the buyer's address, payment and pickup.
--   lbc_server_secret  lets the app's server (Stripe return and webhook) record a payment.

create table if not exists public.lbc_gates (
  key text primary key,
  done boolean not null default false,
  note text,
  updated_at timestamptz not null default now()
);

insert into public.lbc_gates (key) values
  ('broker_registration'), ('food_sales_answer'), ('entity_bank'), ('seller_terms'), ('plant_confirmed'), ('stripe')
on conflict (key) do nothing;

create table if not exists public.lbc_lots (
  id text primary key,
  created_at timestamptz not null default now(),
  drop_id text,
  farmer_id uuid not null references public.lbc_farmers (id),
  plant_name text not null,
  plant_est text,
  inspection text not null default 'state' check (inspection in ('state', 'usda')),
  animal_tag text,
  harvest_on date,
  ready_on date,
  packaged_lb numeric,
  note text
);

create table if not exists public.lbc_server_secret (
  id int primary key default 1 check (id = 1),
  key_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.lbc_farmers
  add column if not exists address text,
  add column if not exists link_token_hash text,
  add column if not exists agreed_at timestamptz,
  add column if not exists agreed_name text,
  add column if not exists terms_version text,
  add column if not exists stripe_account_id text,
  add column if not exists stripe_ready boolean not null default false;

alter table public.lbc_reservations
  add column if not exists lot_id text references public.lbc_lots (id),
  add column if not exists price_cents int,
  add column if not exists final_lb numeric,
  add column if not exists boxes int,
  add column if not exists addr_street text,
  add column if not exists addr_city text,
  add column if not exists addr_state text,
  add column if not exists addr_zip text,
  add column if not exists token_hash text,
  add column if not exists quoted_at timestamptz,
  add column if not exists confirmed_at timestamptz,
  add column if not exists pay_status text not null default 'none',
  add column if not exists pay_method text,
  add column if not exists stripe_session text,
  add column if not exists stripe_pi text,
  add column if not exists paid_cents int,
  add column if not exists fee_cents int,
  add column if not exists paid_at timestamptz,
  add column if not exists ready_at timestamptz,
  add column if not exists picked_up_at timestamptz,
  add column if not exists picked_up_by text;

alter table public.lbc_gates enable row level security;
alter table public.lbc_lots enable row level security;
alter table public.lbc_server_secret enable row level security;
revoke all on public.lbc_gates, public.lbc_lots, public.lbc_server_secret from anon, authenticated;

create index if not exists lbc_reservations_lot_idx on public.lbc_reservations (lot_id);
create unique index if not exists lbc_farmers_link_idx on public.lbc_farmers (link_token_hash) where link_token_hash is not null;

-- ---------- helpers (not callable from outside) ----------

create or replace function public.lbc_hash(v text)
returns text language sql immutable set search_path = '' as $$
  select encode(extensions.digest(coalesce(v, ''), 'sha256'), 'hex')
$$;

-- Orders: every item except the Stripe one. Payments: all of them.
create or replace function public.lbc_orders_open()
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.lbc_gates where key <> 'stripe' and not done)
$$;

create or replace function public.lbc_payments_open()
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.lbc_gates where not done)
$$;

create or replace function public.lbc_server_ok(k text)
returns boolean language sql stable security definer set search_path = '' as $$
  select length(coalesce(k, '')) >= 32
    and exists (select 1 from public.lbc_server_secret where id = 1 and key_hash = public.lbc_hash(k))
$$;

-- ---------- desk ----------

create or replace function public.lbc_desk_data(tok text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  return jsonb_build_object(
    'reservations', coalesce((select jsonb_agg((to_jsonb(r) - 'token_hash') order by r.created_at desc) from public.lbc_reservations r), '[]'::jsonb),
    'farmers', coalesce((select jsonb_agg((to_jsonb(f) - 'link_token_hash') order by f.created_at desc) from public.lbc_farmers f), '[]'::jsonb),
    'lots', coalesce((select jsonb_agg(to_jsonb(l) order by l.created_at desc) from public.lbc_lots l), '[]'::jsonb),
    'gates', coalesce((select jsonb_object_agg(g.key, jsonb_build_object('done', g.done, 'note', g.note, 'updated_at', g.updated_at)) from public.lbc_gates g), '{}'::jsonb),
    'orders_open', public.lbc_orders_open(),
    'payments_open', public.lbc_payments_open()
  );
end $$;

-- Same as before, plus: "ready" stamps the time once.
create or replace function public.lbc_desk_update(tok text, kind text, row_id text, new_status text, note text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  if kind = 'reservation' then
    if new_status not in ('reserved', 'confirmed', 'ready', 'picked-up', 'cancelled') then raise exception 'Unknown status.'; end if;
    update public.lbc_reservations
      set status = new_status, desk_note = left(note, 2000),
          ready_at = case when new_status = 'ready' then coalesce(ready_at, now()) else ready_at end
      where id = row_id;
  elsif kind = 'farmer' then
    if new_status not in ('new', 'talking', 'confirmed', 'declined') then raise exception 'Unknown status.'; end if;
    update public.lbc_farmers set status = new_status, desk_note = left(note, 2000) where id = row_id::uuid;
  else
    raise exception 'Unknown kind.';
  end if;
  return found;
end $$;

create or replace function public.lbc_desk_gate(tok text, k text, is_done boolean, n text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  update public.lbc_gates set done = coalesce(is_done, false), note = left(n, 500), updated_at = now() where key = k;
  if not found then raise exception 'Unknown checklist item.'; end if;
  return true;
end $$;

-- Create or edit a lot. p: id (blank = new), dropId, farmerId, plantName, plantEst, inspection,
-- animalTag, harvestOn, readyOn, packagedLb, note.
create or replace function public.lbc_desk_lot(tok text, p jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  lot text := public.lbc_txt(p, 'id', 20);
  fid uuid;
  insp text := coalesce(public.lbc_txt(p, 'inspection', 10), 'state');
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  if public.lbc_txt(p, 'farmerId', 40) is null then raise exception 'Choose the rancher who is selling this animal.'; end if;
  fid := public.lbc_txt(p, 'farmerId', 40)::uuid;
  if not exists (select 1 from public.lbc_farmers where id = fid) then raise exception 'That rancher is not on the desk.'; end if;
  if public.lbc_txt(p, 'plantName', 160) is null then raise exception 'Name the plant.'; end if;
  if insp not in ('state', 'usda') then raise exception 'Inspection is state or usda.'; end if;
  if lot is null then
    lot := 'LOT-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
    insert into public.lbc_lots (id, farmer_id, plant_name) values (lot, fid, public.lbc_txt(p, 'plantName', 160));
  elsif not exists (select 1 from public.lbc_lots where id = lot) then
    raise exception 'That lot does not exist.';
  end if;
  update public.lbc_lots set
    drop_id = public.lbc_txt(p, 'dropId', 40),
    farmer_id = fid,
    plant_name = public.lbc_txt(p, 'plantName', 160),
    plant_est = public.lbc_txt(p, 'plantEst', 40),
    inspection = insp,
    animal_tag = public.lbc_txt(p, 'animalTag', 80),
    harvest_on = nullif(public.lbc_txt(p, 'harvestOn', 10), '')::date,
    ready_on = nullif(public.lbc_txt(p, 'readyOn', 10), '')::date,
    packaged_lb = nullif(public.lbc_txt(p, 'packagedLb', 12), '')::numeric,
    note = public.lbc_txt(p, 'note', 1000)
  where id = lot;
  return lot;
end $$;

-- Give a rancher his private link. Refused until the seller terms are approved.
create or replace function public.lbc_desk_farmer_link(tok text, farmer_id text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  t text;
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  if not exists (select 1 from public.lbc_gates where key = 'seller_terms' and done) then
    raise exception 'Tick "Seller terms approved" on the checklist before sending a rancher his link.';
  end if;
  t := encode(extensions.gen_random_bytes(24), 'hex');
  update public.lbc_farmers set link_token_hash = public.lbc_hash(t) where id = farmer_id::uuid;
  if not found then raise exception 'That rancher is not on the desk.'; end if;
  return t;
end $$;

-- Set the final price for one reservation and return the buyer's private link token.
-- This is the moment a reservation becomes an offer to sell, so it is refused until orders are open.
create or replace function public.lbc_desk_quote(tok text, row_id text, p_lot text, p_price_cents int, p_lb numeric, p_boxes int)
returns text language plpgsql security definer set search_path = '' as $$
declare
  t text;
  r public.lbc_reservations;
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  if not public.lbc_orders_open() then raise exception 'Orders are not open yet. Finish the checklist first.'; end if;
  select * into r from public.lbc_reservations where id = row_id;
  if r.id is null then raise exception 'That reservation does not exist.'; end if;
  if r.status = 'cancelled' then raise exception 'That reservation was cancelled.'; end if;
  if r.pay_status in ('paid', 'offline') then raise exception 'Already paid. The price cannot change.'; end if;
  if coalesce(p_price_cents, 0) < 100 or p_price_cents > 5000000 then raise exception 'Enter the final price.'; end if;
  if coalesce(p_lb, 0) <= 0 then raise exception 'Enter the pounds.'; end if;
  if not exists (
    select 1 from public.lbc_lots l join public.lbc_farmers f on f.id = l.farmer_id
    where l.id = p_lot and f.agreed_at is not null
  ) then raise exception 'Pick a lot whose rancher has accepted the seller terms.'; end if;
  t := encode(extensions.gen_random_bytes(24), 'hex');
  update public.lbc_reservations set
    lot_id = p_lot, price_cents = p_price_cents, final_lb = p_lb, boxes = greatest(1, coalesce(p_boxes, 1)),
    token_hash = public.lbc_hash(t), quoted_at = now()
  where id = row_id;
  return t;
end $$;

-- The buyer paid the rancher directly (check or cash). No money passes through the Club.
create or replace function public.lbc_desk_paid_offline(tok text, row_id text, p_cents int, p_method text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  if not public.lbc_orders_open() then raise exception 'Orders are not open yet. Finish the checklist first.'; end if;
  update public.lbc_reservations set
    pay_status = 'offline', pay_method = left(coalesce(p_method, 'check'), 40), paid_cents = p_cents, paid_at = now()
  where id = row_id and confirmed_at is not null and pay_status not in ('paid', 'offline');
  if not found then raise exception 'The buyer has to confirm the order first, and it must not already be paid.'; end if;
  return true;
end $$;

create or replace function public.lbc_desk_pickup(tok text, row_id text, who text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  update public.lbc_reservations set
    status = 'picked-up', picked_up_at = now(), picked_up_by = left(coalesce(who, ''), 160)
  where id = row_id and pay_status in ('paid', 'offline');
  if not found then raise exception 'Record the payment before the pickup.'; end if;
  return true;
end $$;

-- ---------- buyer (ticket number plus the private token from the email) ----------

create or replace function public.lbc_ticket(p_id text, p_tok text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  select jsonb_build_object(
    'id', r.id, 'name', r.name, 'product_id', r.product_id, 'qty', r.qty, 'status', r.status,
    'fulfillment', r.fulfillment, 'price_cents', r.price_cents, 'final_lb', r.final_lb, 'boxes', r.boxes,
    'addr_street', r.addr_street, 'addr_city', r.addr_city, 'addr_state', r.addr_state, 'addr_zip', r.addr_zip,
    'confirmed_at', r.confirmed_at, 'pay_status', r.pay_status, 'paid_cents', r.paid_cents, 'paid_at', r.paid_at,
    'ready_at', r.ready_at, 'picked_up_at', r.picked_up_at,
    'plant_name', l.plant_name, 'plant_est', l.plant_est, 'inspection', l.inspection,
    'harvest_on', l.harvest_on, 'ready_on', l.ready_on,
    'seller', coalesce(f.farm_name, f.name), 'seller_area', f.area,
    'orders_open', public.lbc_orders_open(),
    'card_open', public.lbc_payments_open() and f.stripe_ready and f.stripe_account_id is not null
  ) into out
  from public.lbc_reservations r
  join public.lbc_lots l on l.id = r.lot_id
  join public.lbc_farmers f on f.id = l.farmer_id
  where r.id = p_id and r.token_hash is not null and r.token_hash = public.lbc_hash(p_tok);
  return out;
end $$;

-- The buyer accepts the final price and gives the address the sale record needs.
create or replace function public.lbc_ticket_confirm(p_id text, p_tok text, p jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  st text := upper(coalesce(public.lbc_txt(p, 'state', 2), ''));
  insp text;
begin
  if not public.lbc_orders_open() then raise exception 'Orders are not open yet.'; end if;
  select l.inspection into insp
  from public.lbc_reservations r join public.lbc_lots l on l.id = r.lot_id
  where r.id = p_id and r.token_hash is not null and r.token_hash = public.lbc_hash(p_tok) and r.status <> 'cancelled';
  if insp is null then raise exception 'That link is not valid any more. Reply to your email and we will send a new one.'; end if;
  if public.lbc_txt(p, 'street', 200) is null or public.lbc_txt(p, 'city', 120) is null
     or st !~ '^[A-Z]{2}$' or coalesce(public.lbc_txt(p, 'zip', 10), '') !~ '^[0-9]{5}' then
    raise exception 'Please give your street, city, state and ZIP.';
  end if;
  if insp = 'state' and st <> 'GA' then
    raise exception 'This beef is Georgia state-inspected, so by law it can only be sold in Georgia. We cannot sell it to an address in another state yet.';
  end if;
  update public.lbc_reservations set
    addr_street = public.lbc_txt(p, 'street', 200), addr_city = public.lbc_txt(p, 'city', 120),
    addr_state = st, addr_zip = public.lbc_txt(p, 'zip', 10),
    confirmed_at = coalesce(confirmed_at, now()),
    status = case when status = 'reserved' then 'confirmed' else status end
  where id = p_id;
  return true;
end $$;

-- ---------- rancher (his private link) ----------

create or replace function public.lbc_rancher(p_tok text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'name', f.name, 'farm_name', f.farm_name, 'address', f.address, 'agreed_at', f.agreed_at,
    'agreed_name', f.agreed_name, 'terms_version', f.terms_version,
    'has_stripe', f.stripe_account_id is not null, 'stripe_ready', f.stripe_ready,
    'card_open', public.lbc_payments_open()
  )
  from public.lbc_farmers f
  where length(coalesce(p_tok, '')) >= 32 and f.link_token_hash = public.lbc_hash(p_tok)
$$;

create or replace function public.lbc_rancher_agree(p_tok text, p_name text, p_address text, p_version text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.lbc_gates where key = 'seller_terms' and done) then
    raise exception 'The seller terms are not final yet.';
  end if;
  if length(btrim(coalesce(p_name, ''))) < 3 then raise exception 'Type your full name to accept.'; end if;
  if length(btrim(coalesce(p_address, ''))) < 8 then raise exception 'Give the farm''s mailing address. It goes on each sale record.'; end if;
  update public.lbc_farmers set
    agreed_at = now(), agreed_name = left(btrim(p_name), 160), address = left(btrim(p_address), 300),
    terms_version = left(p_version, 40)
  where length(coalesce(p_tok, '')) >= 32 and link_token_hash = public.lbc_hash(p_tok);
  if not found then raise exception 'That link is not valid any more.'; end if;
  return true;
end $$;

-- ---------- the app's server only (needs LBC_SERVER_KEY) ----------

-- Everything the server needs to open a card payment for one confirmed order. Raises if it may not.
create or replace function public.lbc_server_pay_ctx(k text, p_id text, p_tok text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  if not public.lbc_server_ok(k) then raise exception 'Not allowed.'; end if;
  if not public.lbc_payments_open() then raise exception 'Card payment is not open yet.'; end if;
  select jsonb_build_object(
    'id', r.id, 'email', r.email, 'name', r.name, 'product_id', r.product_id, 'qty', r.qty,
    'price_cents', r.price_cents, 'final_lb', r.final_lb, 'account', f.stripe_account_id,
    'seller', coalesce(f.farm_name, f.name), 'stripe_session', r.stripe_session
  ) into out
  from public.lbc_reservations r
  join public.lbc_lots l on l.id = r.lot_id
  join public.lbc_farmers f on f.id = l.farmer_id
  where r.id = p_id and r.token_hash is not null and r.token_hash = public.lbc_hash(p_tok)
    and r.confirmed_at is not null and r.status <> 'cancelled'
    and r.pay_status not in ('paid', 'offline')
    and f.stripe_ready and f.stripe_account_id is not null;
  if out is null then raise exception 'This order cannot be paid by card right now.'; end if;
  return out;
end $$;

create or replace function public.lbc_server_session(k text, p_id text, p_session text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_server_ok(k) then raise exception 'Not allowed.'; end if;
  update public.lbc_reservations set stripe_session = p_session, pay_status = 'started'
  where id = p_id and pay_status not in ('paid', 'offline');
  return found;
end $$;

-- Which Stripe account and session belong to a ticket, so the server can ask Stripe whether it was paid.
create or replace function public.lbc_server_pay_lookup(k text, p_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.lbc_server_ok(k) then raise exception 'Not allowed.'; end if;
  return (
    select jsonb_build_object('id', r.id, 'email', r.email, 'name', r.name, 'price_cents', r.price_cents,
      'stripe_session', r.stripe_session, 'pay_status', r.pay_status, 'account', f.stripe_account_id,
      'seller', coalesce(f.farm_name, f.name))
    from public.lbc_reservations r
    join public.lbc_lots l on l.id = r.lot_id
    join public.lbc_farmers f on f.id = l.farmer_id
    where r.id = p_id
  );
end $$;

-- Record a card payment Stripe has confirmed. Safe to call twice. Returns true only the first time.
create or replace function public.lbc_server_paid(k text, p_id text, p_session text, p_pi text, p_cents int, p_fee int)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_server_ok(k) then raise exception 'Not allowed.'; end if;
  update public.lbc_reservations set
    pay_status = 'paid', pay_method = 'card', stripe_session = p_session, stripe_pi = p_pi,
    paid_cents = p_cents, fee_cents = p_fee, paid_at = now()
  where id = p_id and stripe_session = p_session and pay_status not in ('paid', 'offline');
  return found;
end $$;

create or replace function public.lbc_server_rancher_ctx(k text, p_tok text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.lbc_server_ok(k) then raise exception 'Not allowed.'; end if;
  if not public.lbc_payments_open() then raise exception 'Card payment is not open yet.'; end if;
  return (
    select jsonb_build_object('id', f.id, 'email', f.email, 'name', f.name, 'farm_name', f.farm_name,
      'account', f.stripe_account_id, 'agreed', f.agreed_at is not null)
    from public.lbc_farmers f
    where length(coalesce(p_tok, '')) >= 32 and f.link_token_hash = public.lbc_hash(p_tok)
  );
end $$;

create or replace function public.lbc_server_rancher_stripe(k text, p_farmer text, p_account text, p_ready boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_server_ok(k) then raise exception 'Not allowed.'; end if;
  update public.lbc_farmers set stripe_account_id = p_account, stripe_ready = coalesce(p_ready, false)
  where id = p_farmer::uuid;
  return found;
end $$;

-- ---------- grants ----------

revoke all on function public.lbc_hash(text), public.lbc_server_ok(text) from public, anon, authenticated;
revoke all on function
  public.lbc_orders_open(), public.lbc_payments_open(),
  public.lbc_desk_gate(text, text, boolean, text), public.lbc_desk_lot(text, jsonb),
  public.lbc_desk_farmer_link(text, text), public.lbc_desk_quote(text, text, text, int, numeric, int),
  public.lbc_desk_paid_offline(text, text, int, text), public.lbc_desk_pickup(text, text, text),
  public.lbc_ticket(text, text), public.lbc_ticket_confirm(text, text, jsonb),
  public.lbc_rancher(text), public.lbc_rancher_agree(text, text, text, text),
  public.lbc_server_pay_ctx(text, text, text), public.lbc_server_session(text, text, text),
  public.lbc_server_pay_lookup(text, text), public.lbc_server_paid(text, text, text, text, int, int),
  public.lbc_server_rancher_ctx(text, text), public.lbc_server_rancher_stripe(text, text, text, boolean)
from public;
grant execute on function
  public.lbc_desk_gate(text, text, boolean, text), public.lbc_desk_lot(text, jsonb),
  public.lbc_desk_farmer_link(text, text), public.lbc_desk_quote(text, text, text, int, numeric, int),
  public.lbc_desk_paid_offline(text, text, int, text), public.lbc_desk_pickup(text, text, text),
  public.lbc_ticket(text, text), public.lbc_ticket_confirm(text, text, jsonb),
  public.lbc_rancher(text), public.lbc_rancher_agree(text, text, text, text),
  public.lbc_server_pay_ctx(text, text, text), public.lbc_server_session(text, text, text),
  public.lbc_server_pay_lookup(text, text), public.lbc_server_paid(text, text, text, text, int, int),
  public.lbc_server_rancher_ctx(text, text), public.lbc_server_rancher_stripe(text, text, text, boolean)
to anon, authenticated, service_role;

-- The server key is set out of band (never committed), the same way as the desk password:
-- insert into public.lbc_server_secret (id, key_hash) values (1, encode(extensions.digest('<key>', 'sha256'), 'hex'))
--   on conflict (id) do update set key_hash = excluded.key_hash, updated_at = now();
