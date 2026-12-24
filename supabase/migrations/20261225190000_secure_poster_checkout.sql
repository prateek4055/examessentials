set lock_timeout = '3s';
do $$
declare missing text;
begin
  select string_agg(col, ', ') into missing from unnest(array[
    'id','customer_name','customer_email','customer_phone','address_line1',
    'address_line2','landmark','city','state','pincode','items','total_amount',
    'amount_paid','balance_due','payment_plan','payment_status','razorpay_order_id',
    'razorpay_payment_id']) col
    where not exists (select 1 from information_schema.columns
      where table_schema='public' and table_name='poster_orders' and column_name=col);
  if missing is not null then raise exception 'Missing poster fields: %', missing; end if;
  if not (select relrowsecurity from pg_class where oid='public.poster_orders'::regclass)
    then raise exception 'Review existing read policies before enabling RLS'; end if;
  perform public.has_role(null::uuid, 'admin');
  if not has_table_privilege('service_role','public.poster_orders','INSERT') or
     not has_table_privilege('service_role','public.poster_orders','SELECT')
    then raise exception 'Service role missing access'; end if;
end $$;
alter table public.poster_orders add column if not exists user_id uuid references auth.users(id);
create table public.poster_checkouts (
  order_id text primary key,
  user_id uuid not null,
  amount integer not null check (amount > 0),
  payload jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.poster_checkouts enable row level security;
revoke all on public.poster_checkouts from public, anon, authenticated;
grant select, insert, delete on public.poster_checkouts to service_role;
create unique index poster_payment_once on public.poster_orders (razorpay_payment_id) where razorpay_payment_id is not null;
create unique index poster_order_once on public.poster_orders (razorpay_order_id) where razorpay_order_id is not null;
