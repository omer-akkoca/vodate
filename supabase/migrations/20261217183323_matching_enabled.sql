-- Lets a user opt out of matching. When false, `find_matches` hides the user
-- from everyone else and refuses to return matches to them.
-- Lives in `profile_private` (owner-only RLS) because `profiles` is public.
alter table public.profile_private
  add column matching_enabled boolean not null default true;

grant select (matching_enabled), update (matching_enabled)
  on public.profile_private to authenticated;

-- Same as before, plus the `matching_disabled` check and the `cands` condition.
create or replace function public.find_matches(
  p_thresholds jsonb,
  p_genders public.gender[],
  p_min_age integer default 18,
  p_max_age integer default 99,
  p_page integer default 0
)
returns table(user_id uuid, username text, avatar_url text, overall_pct numeric, total_common integer, category_stats jsonb)
language plpgsql
stable security definer
set search_path to ''
as $function$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  c_page_size constant int := 10;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'insufficient_privilege';
  end if;

  if not exists (
    select 1 from public.profiles p where p.id = v_uid and p.onboarding_completed_at is not null
  ) then
    raise exception 'onboarding_required' using errcode = 'insufficient_privilege';
  end if;

  if exists (
    select 1 from public.profile_private pp where pp.id = v_uid and not pp.matching_enabled
  ) then
    raise exception 'matching_disabled' using errcode = 'insufficient_privilege';
  end if;

  if p_thresholds is null or jsonb_typeof(p_thresholds) <> 'object' then
    raise exception 'match_threshold_invalid' using errcode = 'invalid_parameter_value';
  end if;

  if exists (
    select 1 from jsonb_each(p_thresholds) t
    left join public.categories c on c.slug = t.key and c.is_active
    where c.id is null
       or jsonb_typeof(t.value) <> 'number'
       or (t.value)::numeric not between 0 and 100
       or (t.value)::numeric <> trunc((t.value)::numeric)
  ) then
    raise exception 'match_threshold_invalid' using errcode = 'invalid_parameter_value';
  end if;

  if not exists (select 1 from jsonb_each(p_thresholds) t where (t.value)::numeric > 0) then
    raise exception 'match_thresholds_empty' using errcode = 'invalid_parameter_value';
  end if;

  if p_genders is null or cardinality(p_genders) = 0 then
    raise exception 'match_genders_empty' using errcode = 'invalid_parameter_value';
  end if;

  if p_min_age is null or p_max_age is null or p_min_age < 18 or p_max_age > 120 or p_min_age > p_max_age then
    raise exception 'match_age_range_invalid' using errcode = 'invalid_parameter_value';
  end if;

  if p_page is null or p_page < 0 then
    raise exception 'match_page_invalid' using errcode = 'invalid_parameter_value';
  end if;

  return query
  with th as (
    select c.id as cat_id, c.slug, c.position as cat_pos, (t.value)::int as thr
    from jsonb_each(p_thresholds) t
    join public.categories c on c.slug = t.key and c.is_active
    where (t.value)::int > 0
  ),
  mine as (
    select v.event_id, v.side_id, e.category_id
    from public.votes v
    join public.events e on e.id = v.event_id
    where v.user_id = v_uid and e.status = 'published'
  ),
  cands as (
    select p.id, p.username, p.avatar_url
    from public.profiles p
    join public.profile_private pp on pp.id = p.id
    where p.id <> v_uid
      and p.onboarding_completed_at is not null
      and pp.matching_enabled
      and p.gender = any(p_genders)
      and pp.birth_date is not null
      and pp.birth_date <= (current_date - make_interval(years => p_min_age))::date
      and pp.birth_date >  (current_date - make_interval(years => p_max_age + 1))::date
  ),
  per_cat as (
    select o.user_id as uid, m.category_id,
           count(*)::int as common,
           count(*) filter (where o.side_id = m.side_id)::int as same
    from mine m
    join public.votes o on o.event_id = m.event_id
    join cands c on c.id = o.user_id
    group by o.user_id, m.category_id
  ),
  totals as (
    select pc.uid, sum(pc.common)::int as total_common, sum(pc.same)::int as total_same
    from per_cat pc
    group by pc.uid
  ),
  qualified as (
    select t.*
    from totals t
    where not exists (
      select 1
      from th
      left join per_cat pc on pc.uid = t.uid and pc.category_id = th.cat_id
      where pc.common is null or pc.same * 100 < th.thr * pc.common
    )
  )
  select c.id,
         c.username,
         c.avatar_url,
         round(q.total_same * 100.0 / q.total_common, 1),
         q.total_common,
         (
           select jsonb_agg(
                    jsonb_build_object(
                      'slug', th.slug,
                      'common', pc.common,
                      'same', pc.same,
                      'pct', round(pc.same * 100.0 / pc.common, 1)
                    ) order by th.cat_pos
                  )
           from th
           join per_cat pc on pc.uid = q.uid and pc.category_id = th.cat_id
         )
  from qualified q
  join cands c on c.id = q.uid
  order by q.total_same::numeric / q.total_common desc, q.total_common desc, c.id
  limit c_page_size offset p_page * c_page_size;
end;
$function$;
