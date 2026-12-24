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
revoke insert on public.poster_orders from public, anon, authenticated;
alter table public.poster_orders enable row level security;
create policy poster_staff_updates on public.poster_orders as restrictive for update to authenticated, anon
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
