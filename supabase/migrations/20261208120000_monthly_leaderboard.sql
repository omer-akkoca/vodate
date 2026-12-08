-- Monthly leaderboard ("Ayın Haklıları").
-- Events count toward the month they were created in (Europe/Istanbul),
-- using live vote counts; voting doesn't need to be closed. In each event the
-- side with the most votes wins and every voter on that side earns the
-- event's total vote count. A tie for the top spot means no winner.
-- Returns the top 10 by score plus the caller's own row when they're outside
-- the top 10 (only users with points are listed). `rank` is RANK() (1,2,2,4);
-- list order breaks ties by earliest winning vote.
create or replace function public.get_monthly_leaderboard(p_month date)
returns table(
  user_id uuid,
  username text,
  avatar_url text,
  score bigint,
  rank bigint,
  is_me boolean
)
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_start timestamp := date_trunc('month', p_month::timestamp);
  v_end timestamp := date_trunc('month', p_month::timestamp) + interval '1 month';
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'insufficient_privilege';
  end if;

  return query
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
    select sc.event_id,
           sum(sc.n)::bigint as total,
           max(sc.n) as top_n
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
    select v.user_id as uid,
           sum(w.total)::bigint as pts,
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
  select r.uid, p.username, p.avatar_url, r.pts, r.rnk, r.uid = v_uid
  from ranked r
  join public.profiles p on p.id = r.uid
  where r.rn <= 10 or r.uid = v_uid
  order by r.rn;
end;
$function$;

revoke execute on function public.get_monthly_leaderboard(date) from public, anon;
grant execute on function public.get_monthly_leaderboard(date) to authenticated;
