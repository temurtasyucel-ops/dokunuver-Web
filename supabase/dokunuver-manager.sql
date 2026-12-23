create function public.dokunuver_is_manager() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.site_admins where user_id = auth.uid());
$$;
revoke all on function public.dokunuver_is_manager() from public, anon;
grant execute on function public.dokunuver_is_manager() to authenticated;
