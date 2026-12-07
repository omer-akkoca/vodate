-- Direct votes → events FK so PostgREST can embed votes on events and the app
-- can list only events the current user hasn't voted on (`votes=is.null`;
-- RLS limits embedded votes to the user's own). Existing rows already point
-- to real events through the (event_id, side_id) → sides FK.
alter table public.votes
  add constraint votes_event_id_fkey
  foreign key (event_id) references public.events (id) on delete cascade;
