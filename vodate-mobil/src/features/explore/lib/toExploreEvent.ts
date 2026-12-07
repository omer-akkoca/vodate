import type { ExploreEvent, ExploreEventRow } from "../types";
import { toEventSides } from "./eventSides";
import { toTweetMedia, type ResolvePublicUrl } from "./tweetMedia";
import { isEditedTweet, segmentTweetText } from "./tweetText";

/** Card-ready event, or `null` when the event has no tweet. */
export const toExploreEvent = (
  row: ExploreEventRow,
  resolvePublicUrl: ResolvePublicUrl,
): ExploreEvent | null => {
  const tweet = row.tweets[0];
  if (!tweet) return null;

  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    sides: toEventSides(row.sides),
    votingOpen: row.voting_open,
    tweet: {
      id: tweet.id,
      url: tweet.url,
      tweetedAt: tweet.tweeted_at,
      authorName: tweet.author_name,
      authorUsername: tweet.author_username,
      authorAvatar: tweet.author_avatar,
      segments: segmentTweetText(tweet.text, tweet.entities),
      isEdited: isEditedTweet(tweet.edit_history),
      media: toTweetMedia(tweet.tweet_media, resolvePublicUrl),
    },
  };
};
