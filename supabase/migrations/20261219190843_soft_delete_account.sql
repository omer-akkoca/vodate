-- Soft account deletion ("Hesabımı sil").
--
-- delete_my_account() marks the caller's profile deleted, turns matching off
-- and bans the auth user, so neither a new sign-in nor a token refresh works.
-- Nothing is purged. A deleted user is hidden from everyone: the profiles
-- select policy and every security definer function that lists other users
-- filter on deleted_at (the definitions below are the latest ones, with that
-- filter added). Usernames stay reserved so the account can be restored.
--
-- Restoring an account on request (run as an admin):
--   update public.profiles set deleted_at = null where id = '<user id>';
--   update auth.users set banned_until = null where id = '<user id>';
--   -- matching stays off until the user turns it back on.

alter table public.profiles add column deleted_at timestamptz;

-- Deleted profiles are visible only to their owner.
drop policy "profiles are readable by everyone" on public.profiles;
create policy "profiles are readable by everyone except deleted ones" on public.profiles
  for select using (deleted_at is null or id = (select auth.uid()));

create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'insufficient_privilege';
  end if;

  update public.profiles
     set deleted_at = coalesce(deleted_at, now())
   where id = v_uid;

  update public.profile_private
     set matching_enabled = false
   where id = v_uid;

  update auth.users
     set banned_until = 'infinity'
   where id = v_uid;
end;
$function$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Definer so a deleted user's username (hidden by RLS) still counts as taken.
create or replace function public.check_username(p_username text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when lower(btrim(coalesce(p_username, ''))) !~ '^[a-z0-9_.]{3,20}$' then 'invalid'
    when exists (
      select 1 from public.profiles
       where username = lower(btrim(p_username))
         and id <> (select auth.uid())
    ) then 'taken'
    else 'ok'
  end;
$$;

-- Functions that read profiles bypass RLS: hide deleted users there too.

create or replace function public.messaging_uid()
returns uuid
language plpgsql
stable security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'insufficient_privilege';
  end if;
  if not exists (
    select 1 from public.profiles p where p.id = v_uid and p.onboarding_completed_at is not null and p.deleted_at is null
  ) then
    raise exception 'onboarding_required' using errcode = 'insufficient_privilege';
  end if;
  return v_uid;
end;
$function$;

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
    select 1 from public.profiles p where p.id = v_uid and p.onboarding_completed_at is not null and p.deleted_at is null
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
      and p.onboarding_completed_at is not null and p.deleted_at is null
      and pp.matching_enabled
      and not public.is_blocked_pair(v_uid, p.id)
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

create or replace function public.get_conversation_with(p_user_id uuid)
returns table(user_id uuid, username text, avatar_url text, conversation_id uuid, viewer_state text)
language plpgsql
stable security definer
set search_path to ''
as $function$
#variable_conflict use_column
declare
  v_uid uuid := public.messaging_uid();
begin
  return query
  select p.id, p.username, p.avatar_url, c.id,
         case
           when exists (
             select 1 from public.user_blocks ub
             where ub.blocker_id = v_uid and ub.blocked_id = p.id
           ) then 'blocked'
           when c.id is null then 'new'
           when c.status = 'accepted' then 'accepted'
           when c.requester_id = v_uid then 'request_sent'
           when c.status = 'pending' then 'request_received'
           -- The caller declined it; writing now accepts the conversation.
           else 'new'
         end
  from public.profiles p
  left join public.conversations c
    on least(c.requester_id, c.recipient_id) = least(v_uid, p.id)
   and greatest(c.requester_id, c.recipient_id) = greatest(v_uid, p.id)
  where p.id = p_user_id
    and p.id <> v_uid
    and p.onboarding_completed_at is not null and p.deleted_at is null;
end;
$function$;

create or replace function public.send_message(p_recipient_id uuid, p_body text, p_message_id uuid)
returns table(id uuid, conversation_id uuid, body text, is_mine boolean, created_at timestamptz)
language plpgsql
security definer
set search_path to ''
as $function$
#variable_conflict use_column
declare
  v_uid uuid := public.messaging_uid();
  v_body text := btrim(p_body, E' \t\r\n');
  v_now timestamptz;
  v_conv public.conversations;
begin
  if p_message_id is null or p_recipient_id is null or p_recipient_id = v_uid
     or v_body is null or char_length(v_body) not between 1 and 1000 then
    raise exception 'message_invalid' using errcode = 'invalid_parameter_value';
  end if;

  perform public.lock_user_pair(v_uid, p_recipient_id);

  -- Retry of a send whose response was lost.
  return query
  select m.id, m.conversation_id, m.body, true, m.created_at
  from public.messages m
  join public.conversations c on c.id = m.conversation_id
  where m.id = p_message_id and m.sender_id = v_uid
    and p_recipient_id in (c.requester_id, c.recipient_id);
  if found then return; end if;

  if not exists (
    select 1 from public.profiles p
    where p.id = p_recipient_id and p.onboarding_completed_at is not null and p.deleted_at is null
  ) or public.is_blocked_pair(v_uid, p_recipient_id) then
    raise exception 'message_not_allowed' using errcode = 'insufficient_privilege';
  end if;

  -- After the lock, so messages of a conversation are stored in order.
  v_now := clock_timestamp();

  select c.* into v_conv
  from public.conversations c
  where least(c.requester_id, c.recipient_id) = least(v_uid, p_recipient_id)
    and greatest(c.requester_id, c.recipient_id) = greatest(v_uid, p_recipient_id);

  if not found then
    if exists (
      select 1 from public.profile_private pp where pp.id = v_uid and not pp.matching_enabled
    ) then
      raise exception 'matching_disabled' using errcode = 'insufficient_privilege';
    end if;

    if not exists (
      select 1 from public.profile_private pp
      where pp.id = p_recipient_id and pp.matching_enabled
    ) or not exists (
      select 1
      from public.votes a
      join public.votes b on b.event_id = a.event_id and b.user_id = p_recipient_id
      join public.events e on e.id = a.event_id and e.status = 'published'
      where a.user_id = v_uid
    ) then
      raise exception 'not_matched' using errcode = 'insufficient_privilege';
    end if;

    insert into public.conversations (requester_id, recipient_id, last_message_at, requester_last_read_at)
    values (v_uid, p_recipient_id, v_now, v_now)
    returning * into v_conv;
  else
    if v_conv.status <> 'accepted' then
      if v_conv.requester_id = v_uid then
        -- Same answer whether it's waiting or was declined.
        raise exception 'request_pending' using errcode = 'check_violation';
      end if;
      if v_conv.status = 'pending' then
        raise exception 'request_not_accepted' using errcode = 'check_violation';
      end if;
    end if;

    update public.conversations c
       set status = 'accepted',
           last_message_at = v_now,
           requester_last_read_at = case when c.requester_id = v_uid then v_now else c.requester_last_read_at end,
           recipient_last_read_at = case when c.recipient_id = v_uid then v_now else c.recipient_last_read_at end
     where c.id = v_conv.id;
  end if;

  begin
    insert into public.messages (id, conversation_id, sender_id, body, created_at)
    values (p_message_id, v_conv.id, v_uid, v_body, v_now);
  exception when unique_violation then
    raise exception 'message_invalid' using errcode = 'invalid_parameter_value';
  end;

  perform public.notify_conversation(p_recipient_id, v_uid, v_conv.id);

  return query select p_message_id, v_conv.id, v_body, true, v_now;
end;
$function$;

create or replace function public.get_conversation_details(p_user_id uuid)
returns table(user_id uuid, username text, display_name text, avatar_url text, overall_pct numeric, total_common integer, category_stats jsonb)
language plpgsql
stable security definer
set search_path to ''
as $function$
#variable_conflict use_column
declare
  v_uid uuid := public.messaging_uid();
begin
  if p_user_id is null or p_user_id = v_uid then
    return;
  end if;

  if not exists (
    select 1 from public.conversations c
    where least(c.requester_id, c.recipient_id) = least(v_uid, p_user_id)
      and greatest(c.requester_id, c.recipient_id) = greatest(v_uid, p_user_id)
  ) and not exists (
    select 1 from public.profile_private pp
    where pp.id = p_user_id and pp.matching_enabled
  ) then
    return;
  end if;

  return query
  with per_cat as (
    select e.category_id,
           count(*)::int as common,
           count(*) filter (where o.side_id = m.side_id)::int as same
    from public.votes m
    join public.votes o on o.event_id = m.event_id and o.user_id = p_user_id
    join public.events e on e.id = m.event_id and e.status = 'published'
    where m.user_id = v_uid
    group by e.category_id
  ),
  totals as (
    select coalesce(sum(pc.common), 0)::int as total_common,
           coalesce(sum(pc.same), 0)::int as total_same
    from per_cat pc
  )
  select p.id,
         p.username,
         p.display_name,
         p.avatar_url,
         case when t.total_common > 0 then round(t.total_same * 100.0 / t.total_common, 1) end,
         t.total_common,
         coalesce(
           (
             select jsonb_agg(
                      jsonb_build_object(
                        'slug', c.slug,
                        'name', c.name,
                        'emoji', c.emoji,
                        'common', coalesce(pc.common, 0),
                        'same', coalesce(pc.same, 0),
                        'pct', case when pc.common > 0 then round(pc.same * 100.0 / pc.common, 1) end
                      ) order by c.position
                    )
             from public.categories c
             left join per_cat pc on pc.category_id = c.id
             where c.is_active
           ),
           '[]'::jsonb
         )
  from public.profiles p
  cross join totals t
  where p.id = p_user_id
    and p.onboarding_completed_at is not null and p.deleted_at is null;
end;
$function$;

create or replace function public.get_conversations(
  p_kind text,
  p_before timestamptz default null,
  p_before_id uuid default null
)
returns table(conversation_id uuid, user_id uuid, username text, avatar_url text, is_pending boolean, last_message text, last_message_is_mine boolean, last_message_at timestamptz, unread_count integer)
language plpgsql
stable security definer
set search_path to ''
as $function$
#variable_conflict use_column
declare
  v_uid uuid := public.messaging_uid();
  c_page_size constant int := 20;
begin
  if p_kind is null or p_kind not in ('chats', 'requests') then
    raise exception 'conversation_kind_invalid' using errcode = 'invalid_parameter_value';
  end if;

  return query
  with mine as (
    select c.id, c.status, c.last_message_at,
           case when c.requester_id = v_uid then c.recipient_id else c.requester_id end as other_id,
           case when c.requester_id = v_uid then c.requester_last_read_at else c.recipient_last_read_at end as read_at
    from public.conversations c
    where case
            when p_kind = 'requests' then c.recipient_id = v_uid and c.status = 'pending'
            else c.requester_id = v_uid or (c.recipient_id = v_uid and c.status = 'accepted')
          end
      and (p_before is null or (c.last_message_at, c.id) < (p_before, p_before_id))
  )
  select m.id, m.other_id, p.username, p.avatar_url,
         m.status <> 'accepted',
         lm.body, lm.sender_id = v_uid, m.last_message_at,
         (
           select count(*)::int from public.messages u
           where u.conversation_id = m.id and u.sender_id <> v_uid and u.created_at > m.read_at
         )
  from mine m
  join public.profiles p on p.id = m.other_id and p.deleted_at is null
  join lateral (
    select msg.body, msg.sender_id from public.messages msg
    where msg.conversation_id = m.id
    order by msg.created_at desc, msg.id desc
    limit 1
  ) lm on true
  where not exists (
    select 1 from public.user_blocks ub
    where (ub.blocker_id = v_uid and ub.blocked_id = m.other_id)
       -- A request whose sender has since blocked the caller can't be accepted.
       or (p_kind = 'requests' and ub.blocker_id = m.other_id and ub.blocked_id = v_uid)
  )
  order by m.last_message_at desc, m.id desc
  limit c_page_size;
end;
$function$;

create or replace function public.get_blocked_users()
returns table(user_id uuid, username text, avatar_url text)
language plpgsql
stable security definer
set search_path to ''
as $function$
#variable_conflict use_column
declare
  v_uid uuid := public.messaging_uid();
begin
  return query
  select p.id, p.username, p.avatar_url
  from public.user_blocks ub
  join public.profiles p on p.id = ub.blocked_id and p.deleted_at is null
  where ub.blocker_id = v_uid
  order by ub.created_at desc, p.id;
end;
$function$;

create or replace function public.get_unread_count()
returns integer
language plpgsql
stable security definer
set search_path to ''
as $function$
declare
  v_uid uuid := public.messaging_uid();
begin
  return (
    select count(*)::int
    from public.conversations c
    where v_uid in (c.requester_id, c.recipient_id)
      and not exists (
        select 1 from public.profiles dp
        where dp.id in (c.requester_id, c.recipient_id) and dp.deleted_at is not null
      )
      and not exists (
        select 1 from public.user_blocks ub
        where (ub.blocker_id = v_uid and ub.blocked_id in (c.requester_id, c.recipient_id))
           or (c.status = 'pending' and ub.blocker_id = c.requester_id and ub.blocked_id = v_uid)
      )
      and (
        (c.status = 'pending' and c.recipient_id = v_uid)
        or (
          c.status = 'accepted'
          and exists (
            select 1 from public.messages m
            where m.conversation_id = c.id
              and m.sender_id <> v_uid
              and m.created_at > case when c.requester_id = v_uid
                                      then c.requester_last_read_at
                                      else c.recipient_last_read_at end
          )
        )
      )
  );
end;
$function$;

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
    join public.profiles dp on dp.id = v.user_id and dp.deleted_at is null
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
    join public.profiles dp on dp.id = v.user_id and dp.deleted_at is null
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
