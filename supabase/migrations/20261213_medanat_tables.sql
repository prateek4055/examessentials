-- MedAnat Dedicated Tables Group (Profiles, Progress, Orders)
-- Run in ExamEssentials Supabase SQL Editor or via `supabase db push`

create table if not exists public.medanat_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  xp integer not null default 0,
  badges jsonb not null default '[]'::jsonb,
  plan text not null default 'free' check (plan in ('free', 'semester', 'lifetime')),
  plan_expires_at timestamptz,
  razorpay_payment_id text,
  razorpay_order_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.medanat_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id text not null,
  tier text not null check (tier in ('easy', 'medium', 'hard')),
  learn_done boolean not null default false,
  find_done boolean not null default false,
  test_done boolean not null default false,
  best_wpm integer not null default 0,
  best_accuracy integer not null default 0,
  best_time_sec integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, unit_id, tier)
);

create table if not exists public.medanat_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('semester', 'lifetime')),
  currency text not null check (currency in ('INR', 'USD')),
  amount integer not null,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  status text not null default 'created',
  created_at timestamptz not null default now()
);

alter table public.medanat_profiles enable row level security;
alter table public.medanat_progress enable row level security;
alter table public.medanat_orders enable row level security;

-- Note: drop/recreate policies so the script is idempotent when re-run
drop policy if exists "Users can view own medanat profile" on public.medanat_profiles;
create policy "Users can view own medanat profile"
  on public.medanat_profiles for select using (auth.uid() = id);
drop policy if exists "Users can insert own medanat profile" on public.medanat_profiles;
create policy "Users can insert own medanat profile"
  on public.medanat_profiles for insert with check (auth.uid() = id);
drop policy if exists "Users can update own medanat profile" on public.medanat_profiles;
create policy "Users can update own medanat profile"
  on public.medanat_profiles for update using (auth.uid() = id);

drop policy if exists "Users can view own medanat progress" on public.medanat_progress;
create policy "Users can view own medanat progress"
  on public.medanat_progress for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own medanat progress" on public.medanat_progress;
create policy "Users can insert own medanat progress"
  on public.medanat_progress for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update own medanat progress" on public.medanat_progress;
create policy "Users can update own medanat progress"
  on public.medanat_progress for update using (auth.uid() = user_id);

drop policy if exists "Users can view own medanat orders" on public.medanat_orders;
create policy "Users can view own medanat orders"
  on public.medanat_orders for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own medanat orders" on public.medanat_orders;
create policy "Users can insert own medanat orders"
  on public.medanat_orders for insert with check (auth.uid() = user_id);
-- Security: remove client-side UPDATE on medanat_orders so clients cannot self-mark orders as 'paid'
drop policy if exists "Users can update own medanat orders" on public.medanat_orders;
create unique index if not exists idx_medanat_orders_rzp_order_id on public.medanat_orders (razorpay_order_id);

-- Security Trigger: block non-service_role clients from self-upgrading plan or forging payment IDs
create or replace function public.protect_medanat_profile_plan()
returns trigger
language plpgsql
security definer
as $$
begin
  if current_setting('request.jwt.claim.role', true) = 'service_role' then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if lower(coalesce(auth.jwt() ->> 'email', '')) = 'prateekgoyal4055@gmail.com' then
      new.plan := 'lifetime';
    else
      new.plan := 'free';
    end if;
    new.plan_expires_at := null;
    new.razorpay_order_id := null;
    new.razorpay_payment_id := null;
  elsif tg_op = 'UPDATE' then
    if lower(coalesce(auth.jwt() ->> 'email', '')) = 'prateekgoyal4055@gmail.com' then
      new.plan := 'lifetime';
      new.plan_expires_at := null;
    else
      new.plan := old.plan;
      new.plan_expires_at := old.plan_expires_at;
    end if;
    new.razorpay_order_id := old.razorpay_order_id;
    new.razorpay_payment_id := old.razorpay_payment_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_medanat_profile_plan on public.medanat_profiles;
create trigger trg_protect_medanat_profile_plan
  before insert or update on public.medanat_profiles
  for each row execute function public.protect_medanat_profile_plan();

-- Public Worldwide Leaderboard (safe columns only — no email/order/payment fields)
alter table public.medanat_profiles
  add column if not exists country_code text not null default 'GLOBAL';

drop policy if exists "Public can read leaderboard fields" on public.medanat_profiles;
create or replace view public.medanat_leaderboard as
  select
    id,
    coalesce(nullif(trim(full_name), ''), 'Anatomy Scholar') as display_name,
    xp,
    jsonb_array_length(coalesce(badges, '[]'::jsonb)) as badge_count,
    plan,
    country_code
  from public.medanat_profiles
  order by xp desc, updated_at asc
  limit 100;

grant select on public.medanat_leaderboard to anon, authenticated;
