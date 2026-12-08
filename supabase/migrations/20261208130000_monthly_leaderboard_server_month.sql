-- The leaderboard month is decided by the server (current month in
-- Europe/Istanbul), not the client. Returns the month with the entries so the
-- app's title always matches the list:
--   { "month": "2026-12-01", "entries": [{ user_id, username, avatar_url,
--     score, rank, is_me }, ...] }
-- Scoring is unchanged (see 20261208120000_monthly_leaderboard.sql).
drop function if exists public.get_monthly_leaderboard(date);

create or replace function public.get_monthly_leaderboard()
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_start timestamp := date_trunc('month', now() at time zone 'Europe/Istanbul');
  v_end timestamp := v_start + interval '1 month';
  v_entries jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'insufficient_privilege';
  end if;

  with month_events as (
    select e.id
    from public.events e
    where e.status = 'published'
      and (e.created_at at time zone 'Europe/Istanbul') >= v_start
      and (e.created_at at time zone 'Europe/Istanbul') < v_end
  ),
  side_counts as (
    select v.event_id, v.side_id, count(*) as n
    from public.votes v
    join month_events me on me.id = v.event_id
    group by v.event_id, v.side_id
  ),
  event_totals as (
    select sc.event_id, sum(sc.n)::bigint as total, max(sc.n) as top_n
    from side_counts sc
    group by sc.event_id
  ),
  winners as (
    select sc.event_id, sc.side_id, et.total
    from side_counts sc
    join event_totals et on et.event_id = sc.event_id
    where sc.n = et.top_n
      and (select count(*) from side_counts t
           where t.event_id = sc.event_id and t.n = et.top_n) = 1
  ),
  user_scores as (
    select v.user_id as uid, sum(w.total)::bigint as pts,
           min(v.created_at) as first_win
    from public.votes v
    join winners w on w.event_id = v.event_id and w.side_id = v.side_id
    group by v.user_id
  ),
  ranked as (
    select us.uid, us.pts,
           rank() over (order by us.pts desc) as rnk,
           row_number() over (order by us.pts desc, us.first_win asc, us.uid) as rn
    from user_scores us
  )
  select coalesce(
           jsonb_agg(
             jsonb_build_object(
               'user_id', r.uid,
               'username', p.username,
               'avatar_url', p.avatar_url,
               'score', r.pts,
               'rank', r.rnk,
               'is_me', r.uid = v_uid
             )
             order by r.rn
           ),
           '[]'::jsonb
         )
    into v_entries
  from ranked r
  join public.profiles p on p.id = r.uid
  where r.rn <= 10 or r.uid = v_uid;

  return jsonb_build_object(
    'month', to_char(v_start, 'YYYY-MM-DD'),
    'entries', v_entries
  );
end;
$function$;

revoke execute on function public.get_monthly_leaderboard() from public, anon;
grant execute on function public.get_monthly_leaderboard() to authenticated;
