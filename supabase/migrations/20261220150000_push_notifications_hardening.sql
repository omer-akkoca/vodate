-- Hardening of push notifications before release.
--
-- 1) The notification triggers run inside send_message / respond_message_request.
--    Any error in them (pg_net, Vault, a constraint) would roll back the message
--    itself. Notifications are best effort: errors are logged and swallowed so
--    messaging never breaks because of them.
-- 2) A user keeps at most 10 device tokens (the most recently registered), so
--    fake registrations can't multiply the pushes sent for that user.

create or replace function public.messages_notify()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_conv public.conversations;
  v_to uuid;
  v_type text;
begin
  begin
    select c.* into v_conv from public.conversations c where c.id = new.conversation_id;
    if not found then
      return null;
    end if;

    v_to := case when v_conv.requester_id = new.sender_id then v_conv.recipient_id else v_conv.requester_id end;
    if not public.can_notify(v_to, new.sender_id) then
      return null;
    end if;

    if v_conv.status = 'pending' then
      v_type := 'message_request';
      insert into public.notifications (user_id, type, actor_id)
      values (v_to, 'message_request', new.sender_id);
    elsif v_conv.status = 'accepted' then
      v_type := 'new_message';
    else
      return null;
    end if;

    if exists (
      select 1 from public.profile_private pp where pp.id = v_to and pp.notify_messages
    ) and exists (
      select 1 from public.push_tokens t where t.user_id = v_to
    ) then
      perform public.request_push(jsonb_build_object(
        'type', v_type,
        'user_ids', jsonb_build_array(v_to),
        'actor_id', new.sender_id,
        'message_id', new.id
      ));
    end if;
  exception when others then
    raise warning 'messages_notify failed: % (%)', sqlerrm, sqlstate;
  end;

  return null;
end;
$function$;

create or replace function public.conversations_notify()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if old.status <> 'pending' or new.status <> 'accepted' then
    return null;
  end if;

  begin
    if not public.can_notify(new.requester_id, new.recipient_id) then
      return null;
    end if;

    insert into public.notifications (user_id, type, actor_id)
    values (new.requester_id, 'request_accepted', new.recipient_id);

    if exists (
      select 1 from public.profile_private pp where pp.id = new.requester_id and pp.notify_messages
    ) and exists (
      select 1 from public.push_tokens t where t.user_id = new.requester_id
    ) then
      perform public.request_push(jsonb_build_object(
        'type', 'request_accepted',
        'user_ids', jsonb_build_array(new.requester_id),
        'actor_id', new.recipient_id
      ));
    end if;
  exception when others then
    raise warning 'conversations_notify failed: % (%)', sqlerrm, sqlstate;
  end;

  return null;
end;
$function$;

create or replace function public.register_push_token(p_token text, p_platform text, p_locale text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  c_max_tokens constant int := 10;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'insufficient_privilege';
  end if;

  insert into public.push_tokens (token, user_id, platform, locale)
  values (p_token, v_uid, p_platform, p_locale)
  on conflict (token) do update
    set user_id = excluded.user_id,
        platform = excluded.platform,
        locale = excluded.locale,
        updated_at = now();

  -- Keep only the most recent devices.
  delete from public.push_tokens t
  where t.user_id = v_uid
    and t.token not in (
      select k.token from public.push_tokens k
      where k.user_id = v_uid
      order by k.updated_at desc, k.token
      limit c_max_tokens
    );
end;
$function$;

-- create or replace keeps the existing grants; restated for clarity.
revoke execute on function public.messages_notify(), public.conversations_notify()
  from public, anon, authenticated;
revoke execute on function public.register_push_token(text, text, text) from public, anon;
grant execute on function public.register_push_token(text, text, text) to authenticated;
