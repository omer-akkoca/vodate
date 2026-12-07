import { z } from "zod";

const span = { start: z.number(), end: z.number() };

/** `raw_json.data.entities` from the X API (only the parts the card uses). */
export const tweetEntitiesSchema = z.object({
  mentions: z.array(z.object({ ...span, username: z.string() })).optional(),
  hashtags: z.array(z.object({ ...span, tag: z.string() })).optional(),
  urls: z
    .array(
      z.object({
        ...span,
        url: z.string(),
        display_url: z.string().optional(),
      }),
    )
    .optional(),
});

/** `raw_json.data.edit_history_tweet_ids`. */
export const editHistorySchema = z.array(z.string());
