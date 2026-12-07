import {
  editHistorySchema,
  tweetEntitiesSchema,
} from "../schemas/tweet.schema";
import type { TweetLinkKind, TweetTextSegment } from "../types";
import { xHashtagUrl, xProfileUrl } from "./xLinks";

interface LinkCandidate {
  start: number;
  kind: TweetLinkKind;
  /** Exact text expected in the tweet. */
  literal: string;
  /** Text to show; `null` keeps the matched text as written. */
  display: string | null;
  url: string;
}

const toCandidates = (entities: unknown): LinkCandidate[] => {
  const parsed = tweetEntitiesSchema.safeParse(entities);
  if (!parsed.success) return [];
  const { mentions = [], hashtags = [], urls = [] } = parsed.data;

  return [
    ...mentions.map((m) => ({
      start: m.start,
      kind: "mention" as const,
      literal: `@${m.username}`,
      display: null,
      url: xProfileUrl(m.username),
    })),
    ...hashtags.map((h) => ({
      start: h.start,
      kind: "hashtag" as const,
      literal: `#${h.tag}`,
      display: null,
      url: xHashtagUrl(h.tag),
    })),
    ...urls.map((u) => ({
      start: u.start,
      kind: "url" as const,
      literal: u.url,
      display: u.display_url ?? u.url,
      url: u.url,
    })),
  ].sort((a, b) => a.start - b.start);
};

/** X escapes these three characters in tweet text. */
export const decodeHtmlEntities = (text: string): string =>
  text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/**
 * Splits tweet text into plain and link segments.
 *
 * Entity indices from X are not reliable against the stored text (code
 * points vs. UTF-16, HTML escaping, trailing media links trimmed off), so
 * each entity is located by searching for its literal text after the
 * previous match; the indices are only used for ordering. Entities whose
 * text can't be found (e.g. `pic.x.com` links cut from the end) are
 * skipped, which also drops duplicates.
 */
export const segmentTweetText = (
  text: string,
  entities: unknown,
): TweetTextSegment[] => {
  const segments: TweetTextSegment[] = [];
  let cursor = 0;

  const pushText = (raw: string) => {
    if (raw) segments.push({ kind: "text", text: decodeHtmlEntities(raw) });
  };

  for (const candidate of toCandidates(entities)) {
    const index = text.indexOf(candidate.literal, cursor);
    if (index === -1) continue;

    pushText(text.slice(cursor, index));
    const end = index + candidate.literal.length;
    segments.push({
      kind: candidate.kind,
      text: candidate.display ?? text.slice(index, end),
      url: candidate.url,
    });
    cursor = end;
  }

  pushText(text.slice(cursor));
  return segments;
};

/** X keeps every version's ID; more than one means the tweet was edited. */
export const isEditedTweet = (editHistory: unknown): boolean => {
  const parsed = editHistorySchema.safeParse(editHistory);
  return parsed.success && parsed.data.length > 1;
};
