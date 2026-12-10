-- get_city_champions also returns the champion's display_name, shown in the
-- app's champion sheet. Otherwise identical to 20261209120000_city_champions.sql.
--   [{ province_id, user_id, username, display_name, avatar_url, score, is_me }]
create or replace function public.get_city_champions()
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_entries jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'insufficient_privilege';
  end if;

  with side_counts as (
    select v.event_id, v.side_id, count(*) as n
    from public.votes v
    join public.events e on e.id = v.event_id
    where e.status = 'published'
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
    select pp.province_id, us.uid, us.pts,
           row_number() over (
             partition by pp.province_id
             order by us.pts desc, us.first_win asc, us.uid
           ) as rn
    from user_scores us
    join public.profile_private pp on pp.id = us.uid
    where pp.province_id is not null
  )
  select coalesce(
           jsonb_agg(
             jsonb_build_object(
               'province_id', r.province_id,
               'user_id', r.uid,
               'username', p.username,
               'display_name', p.display_name,
               'avatar_url', p.avatar_url,
               'score', r.pts,
               'is_me', r.uid = v_uid
             )
             order by r.province_id
           ),
           '[]'::jsonb
         )
    into v_entries
  from ranked r
  join public.profiles p on p.id = r.uid
  where r.rn = 1;

  return v_entries;
end;
$function$;

revoke execute on function public.get_city_champions() from public, anon;
grant execute on function public.get_city_champions() to authenticated;
