-- The conversation details page: the other user's profile with the caller's
-- agreement with them in every category, and clearing the caller's own
-- messages from a conversation.

-- The other user and how often the two picked the same side, overall and per
-- active category (all of them, including ones without common votes).
-- No row if the user doesn't exist, or if the two have no conversation and the
-- other user has matching turned off (find_matches wouldn't show them either).
create function public.get_conversation_details(p_user_id uuid)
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
    and p.onboarding_completed_at is not null;
end;
$function$;

-- Deletes every message the caller sent in the conversation, for both sides.
-- The other user's messages stay.
create function public.delete_my_messages(p_conversation_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := public.messaging_uid();
  v_other uuid;
begin
  select case when c.requester_id = v_uid then c.recipient_id else c.requester_id end
    into v_other
  from public.conversations c
  where c.id = p_conversation_id and v_uid in (c.requester_id, c.recipient_id);
  if not found then
    raise exception 'conversation_not_found' using errcode = 'no_data_found';
  end if;

  perform public.lock_user_pair(v_uid, v_other);

  delete from public.messages m
  where m.conversation_id = p_conversation_id and m.sender_id = v_uid;
  if not found then
    return;
  end if;

  -- Keeps list order right; with no message left the conversation drops out
  -- of the lists, so the old value is kept.
  update public.conversations c
     set last_message_at = coalesce(
           (select max(m.created_at) from public.messages m where m.conversation_id = c.id),
           c.last_message_at
         )
   where c.id = p_conversation_id;

  perform public.notify_conversation(v_other, v_uid, p_conversation_id);
end;
$function$;

revoke execute on function
  public.get_conversation_details(uuid),
  public.delete_my_messages(uuid)
from public, anon;

grant execute on function
  public.get_conversation_details(uuid),
  public.delete_my_messages(uuid)
to authenticated;
