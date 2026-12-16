-- Total vote count of an event, readable before voting. Exposed to PostgREST
-- as a computed field: `events?select=id,total_votes`. Only the total is
-- returned; per-side counts stay behind `get_event_results` (voted users).
-- SECURITY DEFINER because `votes` RLS only lets users read their own rows.
create or replace function public.total_votes(e public.events)
returns bigint
language sql
stable
security definer
set search_path to ''
as $$
  select count(*)
  from public.votes v
  where v.event_id = e.id
    and (e.status = 'published' or public.is_admin());
$$;

revoke all on function public.total_votes(public.events) from public, anon;
grant execute on function public.total_votes(public.events) to authenticated;
