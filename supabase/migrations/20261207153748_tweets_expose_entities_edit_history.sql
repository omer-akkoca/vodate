-- The app needs tweet entities (mentions, hashtags, urls) and edit history
-- without exposing the whole raw_json payload. Expose only these two parts
-- as stored generated columns with column-level select grants.
alter table public.tweets
  add column entities jsonb
    generated always as (raw_json -> 'data' -> 'entities') stored,
  add column edit_history jsonb
    generated always as (raw_json -> 'data' -> 'edit_history_tweet_ids') stored;

grant select (entities, edit_history) on public.tweets to anon, authenticated;
