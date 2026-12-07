-- What is for sale, and each rancher's deal, set from the desk instead of in code.
--
-- lbc_settings.catalog is an overlay on src/lib/catalog.ts:
--   { "prices": { "<productId>": { "price": 199, "hidden": false } }, "drops": [ ...Drop ],
--     "products": [ ...Product ], "farms": [ ...Farm ], "processors": [ ...Processor ] }
-- products, farms and processors: same id as one in the code replaces it, a new id is added.
-- A missing key means "use what the code says". When "drops" is present it replaces the code's list.

create table if not exists public.lbc_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.lbc_settings enable row level security;
revoke all on public.lbc_settings from anon, authenticated;

-- Public: prices and drops are shown on the site anyway.
create or replace function public.lbc_catalog()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((select value from public.lbc_settings where key = 'catalog'), '{}'::jsonb)
$$;

create or replace function public.lbc_desk_catalog(tok text, p jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  if p is null or jsonb_typeof(p) <> 'object' or length(p::text) > 200000 then raise exception 'That is not a valid catalog.'; end if;
  if p ? 'drops' and jsonb_typeof(p -> 'drops') <> 'array' then raise exception 'Drops must be a list.'; end if;
  if p ? 'products' and jsonb_typeof(p -> 'products') <> 'array' then raise exception 'Products must be a list.'; end if;
  if p ? 'farms' and jsonb_typeof(p -> 'farms') <> 'array' then raise exception 'Farms must be a list.'; end if;
  if p ? 'processors' and jsonb_typeof(p -> 'processors') <> 'array' then raise exception 'Plants must be a list.'; end if;
  if p ? 'prices' and jsonb_typeof(p -> 'prices') <> 'object' then raise exception 'Prices must be a table.'; end if;
  insert into public.lbc_settings (key, value) values ('catalog', p)
  on conflict (key) do update set value = excluded.value, updated_at = now();
  return true;
end $$;

-- The deal with each rancher: the Club's commission and what was agreed on price, in his own row.
alter table public.lbc_farmers
  add column if not exists fee_bps int check (fee_bps is null or (fee_bps >= 0 and fee_bps <= 3000)),
  add column if not exists deal_note text,
  add column if not exists deal_at timestamptz;

create or replace function public.lbc_desk_deal(tok text, farmer_id text, p_bps int, p_note text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.lbc_desk_ok(tok) then raise exception 'Desk session expired. Sign in again.'; end if;
  if p_bps is not null and (p_bps < 0 or p_bps > 3000) then raise exception 'Commission is between 0 and 30 percent.'; end if;
  update public.lbc_farmers set fee_bps = p_bps, deal_note = nullif(left(btrim(coalesce(p_note, '')), 1000), ''), deal_at = now()
  where id::text = farmer_id;
  if not found then raise exception 'That rancher is not on the desk.'; end if;
  return true;
end $$;

-- The rancher sees his own deal on his page.
create or replace function public.lbc_rancher(p_tok text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'name', f.name, 'farm_name', f.farm_name, 'address', f.address, 'agreed_at', f.agreed_at,
    'agreed_name', f.agreed_name, 'terms_version', f.terms_version,
    'has_stripe', f.stripe_account_id is not null, 'stripe_ready', f.stripe_ready,
    'card_open', public.lbc_payments_open(),
    'fee_bps', f.fee_bps, 'deal_note', f.deal_note
  )
  from public.lbc_farmers f
  where length(coalesce(p_tok, '')) >= 32 and f.link_token_hash = public.lbc_hash(p_tok)
$$;

-- Card payments take the commission agreed with that rancher (fee_bps), when one is set.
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
    'seller', coalesce(f.farm_name, f.name), 'stripe_session', r.stripe_session, 'fee_bps', f.fee_bps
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

revoke all on function public.lbc_catalog(), public.lbc_desk_catalog(text, jsonb), public.lbc_desk_deal(text, text, int, text) from public;
grant execute on function public.lbc_catalog(), public.lbc_desk_catalog(text, jsonb), public.lbc_desk_deal(text, text, int, text) to anon, authenticated, service_role;
