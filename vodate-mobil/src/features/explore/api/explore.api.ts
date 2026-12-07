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

// One request for the whole page: event → its tweet → the tweet's media.
// `!inner` keeps only events that have a tweet.
const EVENT_SELECT = `
  id, title, summary, created_at,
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
`;

const resolveTweetMediaUrl = (path: string): string =>
  supabase.storage.from(TWEET_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;

/** Published events with their tweet, newest first, one page after `cursor`. */
export const getPublishedEvents = async (
  cursor?: EventsCursor,
): Promise<EventsPage> => {
  let query = supabase
    .from("events")
    .select(EVENT_SELECT)
    .eq("status", "published")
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
