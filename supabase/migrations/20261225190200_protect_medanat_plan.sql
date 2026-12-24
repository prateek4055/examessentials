-- Verified MedAnat purchases use service_role. Browser profile saves can
-- still update progress but cannot assign or transfer a paid entitlement.
create function public.guard_medanat_plan() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      if new.plan is distinct from 'free' or new.plan_expires_at is not null then
        raise exception 'Plan requires payment verification' using errcode = '42501';
      end if;
    elsif new.id is distinct from old.id or new.plan is distinct from old.plan
       or new.plan_expires_at is distinct from old.plan_expires_at then
      raise exception 'Plan requires payment verification' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;

create trigger protect_medanat_plan before insert or update on public.medanat_profiles
for each row execute function public.guard_medanat_plan();
