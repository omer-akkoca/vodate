import type { Tables } from "@src/core/supabase/database.types";

/** Keyset cursor: the last row of the previous page. */
export interface EventsCursor {
  createdAt: string;
  id: string;
}

// --- Rows as returned by the nested events → tweets → tweet_media select ---

export type TweetMediaRow = Pick<
  Tables<"tweet_media">,
  | "type"
  | "position"
  | "storage_path"
  | "original_url"
  | "thumbnail_storage_path"
  | "original_thumbnail_url"
  | "width"
  | "height"
>;

export type TweetRow = Pick<
  Tables<"tweets">,
  | "id"
  | "url"
  | "text"
  | "tweeted_at"
  | "author_name"
  | "author_username"
  | "author_avatar"
> & {
  /** `raw_json.data.entities`; narrowed with zod in `lib/tweetText`. */
  entities: unknown;
  /** `raw_json.data.edit_history_tweet_ids`; narrowed with zod. */
  edit_history: unknown;
  tweet_media: TweetMediaRow[];
};

export type ExploreEventRow = Pick<
  Tables<"events">,
  "id" | "title" | "summary" | "created_at"
> & {
  tweets: TweetRow[];
};

// --- Card-ready shapes ---

export type TweetLinkKind = "mention" | "hashtag" | "url";

export type TweetTextSegment =
  | { kind: "text"; text: string }
  | { kind: TweetLinkKind; text: string; url: string };

export interface TweetMedia {
  key: string;
  kind: "photo" | "video";
  /** Photo itself, or the video's cover. */
  imageUri: string | null;
  /** Video file; `null` for photos. */
  videoUri: string | null;
  /** width / height, when known. */
  aspectRatio: number | null;
}

export interface Tweet {
  id: string;
  url: string;
  tweetedAt: string;
  authorName: string | null;
  authorUsername: string;
  authorAvatar: string | null;
  segments: TweetTextSegment[];
  isEdited: boolean;
  media: TweetMedia[];
}

export interface ExploreEvent {
  id: string;
  title: string | null;
  summary: string | null;
  tweet: Tweet;
}

export interface EventsPage {
  events: ExploreEvent[];
  nextCursor: EventsCursor | undefined;
}
