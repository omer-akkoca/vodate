import { supabase } from "@src/core/supabase/client";

import {
  buildCursorFilter,
  EVENTS_PAGE_SIZE,
  getNextCursor,
} from "../lib/eventsPagination";
import { toExploreEvent } from "../lib/toExploreEvent";
import type {
  EventsCursor,
  EventsPage,
  ExploreEvent,
  ExploreEventRow,
} from "../types";

const TWEET_MEDIA_BUCKET = "tweet-media";

// Event → its category, total vote count (computed field), its sides and its
// tweet → the tweet's media; everything a card needs.
// `!inner` keeps only events that have a tweet. FK hint: `votes` links both
// `events` and `sides`, which would otherwise make the `sides` embed ambiguous.
const EVENT_CARD_SELECT = `
  id, title, summary, created_at, voting_open, total_votes,
  category:categories(name, emoji),
  sides!sides_event_id_fkey(id, name, position),
  tweets!inner(
    id, url, text, tweeted_at,
    author_name, author_username, author_avatar,
    entities, edit_history,
    tweet_media(
      type, position, width, height,
      storage_path, original_url,
      thumbnail_storage_path, original_thumbnail_url
    )
  )
` as const;

// `votes()` is an empty embed used only by the anti-join in
// `getPublishedEvents` (current user's votes `is null`), so only events they
// haven't voted on are listed. The user filter is explicit: RLS lets admins
// read everyone's votes.
const EVENT_SELECT =
  `${EVENT_CARD_SELECT}, votes!votes_event_id_fkey()` as const;

const resolveTweetMediaUrl = (path: string): string =>
  supabase.storage.from(TWEET_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;

/** Published events with their tweet, newest first, one page after `cursor`. */
export const getPublishedEvents = async (
  cursor?: EventsCursor,
): Promise<EventsPage> => {
  // Read from local storage; no network call.
  const { data: auth } = await supabase.auth.getSession();
  const userId = auth.session?.user.id;
  if (!userId) throw new Error("not_authenticated");

  let query = supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("status", "published")
    .eq("votes.user_id", userId)
    .is("votes", null)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(EVENTS_PAGE_SIZE);

  if (cursor) query = query.or(buildCursorFilter(cursor));

  const { data, error } = await query;
  if (error) throw error;

  const rows: ExploreEventRow[] = data;
  return {
    events: rows
      .map((row) => toExploreEvent(row, resolveTweetMediaUrl))
      .filter((event): event is ExploreEvent => event !== null),
    // Based on the raw rows, so a dropped event can't end paging early.
    nextCursor: getNextCursor(rows),
  };
};

/**
 * Card-ready published events with the given ids, in no particular order.
 * Events without a tweet are left out.
 */
export const getEventsByIds = async (
  ids: readonly string[],
): Promise<ExploreEvent[]> => {
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from("events")
    .select(EVENT_CARD_SELECT)
    .eq("status", "published")
    .in("id", ids);
  if (error) throw error;

  const rows: ExploreEventRow[] = data;
  return rows
    .map((row) => toExploreEvent(row, resolveTweetMediaUrl))
    .filter((event): event is ExploreEvent => event !== null);
};
