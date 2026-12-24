-- Apply after the verified checkout client is live. No customer rows are rewritten.
set lock_timeout = '3s';
revoke insert on public.poster_orders from public, anon, authenticated;
create policy poster_verified_insert on public.poster_orders as restrictive
  for insert to authenticated, anon with check (false);
create policy poster_staff_updates on public.poster_orders as restrictive for update to authenticated, anon
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
