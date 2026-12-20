-- Push notifications and the in-app notification list.
--
-- Types:
--   message_request   someone sent the user a message request   (push + list)
--   new_message       a message in an accepted conversation     (push only)
--   request_accepted  the user's request was accepted           (push + list)
--   new_event         a debate was published                    (push + list)
-- A declined request, a block or a report is never announced.
--
-- Pushes are sent by the `send-push` Edge Function. The database calls it with
-- pg_net (the request goes out only after the transaction commits). Its URL
-- and shared secret live in Vault; until both exist no push is sent, but list
-- rows are still written:
--   select vault.create_secret('https://<ref>.supabase.co/functions/v1/send-push', 'push_function_url');
--   select vault.create_secret('<random string>', 'push_webhook_secret');
-- The same secret is set on the function as PUSH_WEBHOOK_SECRET.

create extension if not exists pg_net with schema extensions;

-- ---------------------------------------------------------------------
-- 1) Preferences (owner-only, next to matching_enabled)
-- ---------------------------------------------------------------------
alter table public.profile_private
  add column notify_messages boolean not null default true,
  add column notify_message_preview boolean not null default true,
  add column notify_new_events boolean not null default true;

grant update (notify_messages, notify_message_preview, notify_new_events)
  on public.profile_private to authenticated;

-- ---------------------------------------------------------------------
-- 2) Tables
-- ---------------------------------------------------------------------

-- One row per device. A token moves to whoever registers it last, so a shared
-- phone only gets the signed-in user's pushes.
create table public.push_tokens (
  token      text primary key check (token ~ '^Expo(nent)?PushToken\[[^\]]{1,200}\]$'),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  platform   text not null check (platform in ('ios', 'android')),
  -- Language the device's pushes are written in.
  locale     text not null check (locale in ('tr', 'en')),
  updated_at timestamptz not null default now()
);

create index push_tokens_user_idx on public.push_tokens (user_id);

create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  type       text not null check (type in ('message_request', 'request_accepted', 'new_event')),
  actor_id   uuid references public.profiles (id) on delete cascade,
  event_id   uuid references public.events (id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at    timestamptz,
  -- new_event only: when a push went out for it (daily cap).
  pushed_at  timestamptz,
  check ((type = 'new_event') = (event_id is not null)),
  check ((type = 'new_event') = (actor_id is null))
);

create index notifications_user_idx on public.notifications (user_id, created_at desc, id desc);
create index notifications_unread_idx on public.notifications (user_id) where read_at is null;
create index notifications_actor_idx on public.notifications (actor_id) where actor_id is not null;
create index notifications_event_idx on public.notifications (event_id) where event_id is not null;
create index notifications_pushed_idx on public.notifications (user_id, pushed_at) where pushed_at is not null;
-- A debate is announced to a user once, even if publishing is retried.
create unique index notifications_user_event_key on public.notifications (user_id, event_id)
  where event_id is not null;

alter table public.push_tokens enable row level security;
alter table public.notifications enable row level security;

-- Closed to clients; everything goes through the functions below.
revoke all on public.push_tokens, public.notifications from anon, authenticated;

-- ---------------------------------------------------------------------
-- 3) Internal helpers (not callable by clients)
-- ---------------------------------------------------------------------

-- Whether `p_actor` may cause a notification for `p_to`.
create function public.can_notify(p_to uuid, p_actor uuid)
returns boolean
language sql
stable security definer
set search_path to ''
as $function$
  select exists (
           select 1 from public.profiles p
           where p.id = p_to and p.deleted_at is null
         )
     and exists (
           select 1 from public.profiles p
           where p.id = p_actor and p.deleted_at is null
         )
     and not public.is_blocked_pair(p_to, p_actor);
$function$;

-- Asks `send-push` to deliver one push type to `p_payload->'user_ids'`.
-- Silently does nothing until the Vault secrets exist.
create function public.request_push(p_payload jsonb)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_url text;
  v_secret text;
begin
  select ds.decrypted_secret into v_url
  from vault.decrypted_secrets ds where ds.name = 'push_function_url';
  select ds.decrypted_secret into v_secret
  from vault.decrypted_secrets ds where ds.name = 'push_webhook_secret';

  if v_url is null or v_secret is null then
    raise log 'request_push: push_function_url or push_webhook_secret missing in vault';
    return;
  end if;

  perform net.http_post(
    url := v_url,
    body := p_payload,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-push-secret', v_secret
    ),
    timeout_milliseconds := 10000
  );
end;
$function$;

-- A message was stored: a request (first message of a pending conversation)
-- or a message in an accepted one. Runs after send_message updated the
-- conversation, so its status is the current one.
create function public.messages_notify()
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

  return null;
end;
$function$;

create trigger messages_notify
  after insert on public.messages
  for each row execute function public.messages_notify();

-- A pending request was accepted (respond_message_request). A declined one is
-- never announced; a declined conversation that is later written to arrives
-- as a new_message instead.
create function public.conversations_notify()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if old.status <> 'pending' or new.status <> 'accepted' then
    return null;
  end if;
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

  return null;
end;
$function$;

create trigger conversations_notify
  after update of status on public.conversations
  for each row execute function public.conversations_notify();

-- ---------------------------------------------------------------------
-- 4) New debate fan-out (called by publish-tweet with the service role)
-- ---------------------------------------------------------------------

-- Lists the debate for every active user and pushes it to those who want it
-- and got fewer than two debate pushes today (Istanbul day). Safe to call
-- again: users who already have the row are skipped.
create function public.fanout_new_event(p_event_id uuid)
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare
  c_daily_cap constant int := 2;
  c_chunk constant int := 500;
  v_day_start timestamptz := date_trunc('day', now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul';
  v_ids uuid[];
  v_total int := 0;
  v_offset int := 1;
begin
  if not exists (
    select 1 from public.events e where e.id = p_event_id and e.status = 'published'
  ) then
    raise exception 'event_not_published' using errcode = 'invalid_parameter_value';
  end if;

  insert into public.notifications (user_id, type, event_id)
  select p.id, 'new_event', p_event_id
  from public.profiles p
  where p.onboarding_completed_at is not null and p.deleted_at is null
  on conflict (user_id, event_id) where event_id is not null do nothing;

  with pushed as (
    update public.notifications n
       set pushed_at = now()
     where n.event_id = p_event_id
       and n.pushed_at is null
       and n.read_at is null
       and exists (
         select 1 from public.profile_private pp
         where pp.id = n.user_id and pp.notify_new_events
       )
       and exists (select 1 from public.push_tokens t where t.user_id = n.user_id)
       and (
         select count(*) from public.notifications o
         where o.user_id = n.user_id and o.type = 'new_event' and o.pushed_at >= v_day_start
       ) < c_daily_cap
    returning n.user_id
  )
  select coalesce(array_agg(user_id), '{}') into v_ids from pushed;

  v_total := coalesce(array_length(v_ids, 1), 0);
  while v_offset <= v_total loop
    perform public.request_push(jsonb_build_object(
      'type', 'new_event',
      'user_ids', to_jsonb(v_ids[v_offset : v_offset + c_chunk - 1]),
      'event_id', p_event_id
    ));
    v_offset := v_offset + c_chunk;
  end loop;

  return v_total;
end;
$function$;

-- ---------------------------------------------------------------------
-- 5) Client functions
-- ---------------------------------------------------------------------

create function public.register_push_token(p_token text, p_platform text, p_locale text)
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

  insert into public.push_tokens (token, user_id, platform, locale)
  values (p_token, v_uid, p_platform, p_locale)
  on conflict (token) do update
    set user_id = excluded.user_id,
        platform = excluded.platform,
        locale = excluded.locale,
        updated_at = now();
end;
$function$;

create function public.unregister_push_token(p_token text)
returns void
language sql
security definer
set search_path to ''
as $function$
  delete from public.push_tokens t
  where t.token = p_token and t.user_id = (select auth.uid());
$function$;

-- The caller's notifications, newest first, 20 a page. Rows of deleted or
-- blocked users and of debates that are no longer published are hidden.
create function public.get_notifications(
  p_before timestamptz default null,
  p_before_id uuid default null
)
returns table(
  id uuid,
  type text,
  created_at timestamptz,
  is_read boolean,
  actor_id uuid,
  actor_username text,
  actor_avatar_url text,
  event_id uuid,
  event_title text
)
language plpgsql
stable security definer
set search_path to ''
as $function$
#variable_conflict use_column
declare
  v_uid uuid := public.messaging_uid();
  c_page_size constant int := 20;
begin
  return query
  select n.id, n.type, n.created_at, n.read_at is not null,
         n.actor_id, p.username, p.avatar_url,
         n.event_id, coalesce(e.title, e.summary)
  from public.notifications n
  left join public.profiles p on p.id = n.actor_id
  left join public.events e on e.id = n.event_id
  where n.user_id = v_uid
    and (p_before is null or (n.created_at, n.id) < (p_before, p_before_id))
    and (n.actor_id is null or (p.deleted_at is null and not public.is_blocked_pair(v_uid, n.actor_id)))
    and (n.event_id is null or e.status = 'published')
  order by n.created_at desc, n.id desc
  limit c_page_size;
end;
$function$;

create function public.get_unread_notification_count()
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
    from public.notifications n
    left join public.profiles p on p.id = n.actor_id
    left join public.events e on e.id = n.event_id
    where n.user_id = v_uid
      and n.read_at is null
      and (n.actor_id is null or (p.deleted_at is null and not public.is_blocked_pair(v_uid, n.actor_id)))
      and (n.event_id is null or e.status = 'published')
  );
end;
$function$;

create function public.mark_notifications_read()
returns void
language sql
security definer
set search_path to ''
as $function$
  update public.notifications n
     set read_at = now()
   where n.user_id = (select auth.uid()) and n.read_at is null;
$function$;

-- Same as before, plus: the device tokens are removed.
create or replace function public.delete_my_account()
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

  delete from public.push_tokens where user_id = v_uid;

  update auth.users
     set banned_until = 'infinity'
   where id = v_uid;
end;
$function$;

-- ---------------------------------------------------------------------
-- 6) Privileges
-- ---------------------------------------------------------------------
revoke execute on function
  public.can_notify(uuid, uuid),
  public.request_push(jsonb),
  public.messages_notify(),
  public.conversations_notify(),
  public.fanout_new_event(uuid)
from public, anon, authenticated;

grant execute on function public.fanout_new_event(uuid) to service_role;

revoke execute on function
  public.register_push_token(text, text, text),
  public.unregister_push_token(text),
  public.get_notifications(timestamptz, uuid),
  public.get_unread_notification_count(),
  public.mark_notifications_read()
from public, anon;

grant execute on function
  public.register_push_token(text, text, text),
  public.unregister_push_token(text),
  public.get_notifications(timestamptz, uuid),
  public.get_unread_notification_count(),
  public.mark_notifications_read()
to authenticated;
