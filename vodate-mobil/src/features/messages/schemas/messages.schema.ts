import { z } from "zod";

export const MESSAGE_MAX = 1000;

/** One row of `get_conversations()`. */
export const conversationRowSchema = z.object({
  conversation_id: z.string(),
  user_id: z.string(),
  username: z.string(),
  avatar_url: z.string().nullable(),
  is_pending: z.boolean(),
  last_message: z.string(),
  last_message_is_mine: z.boolean(),
  last_message_at: z.string(),
  unread_count: z.number(),
});

/** Where the signed-in user stands with the other one. */
export const viewerStateSchema = z.enum([
  "new",
  "request_sent",
  "request_received",
  "accepted",
  "blocked",
]);

/** The row of `get_conversation_with()`. */
export const threadRowSchema = z.object({
  user_id: z.string(),
  username: z.string(),
  avatar_url: z.string().nullable(),
  conversation_id: z.string().nullable(),
  viewer_state: viewerStateSchema,
});

/** One row of `get_messages()` and the row of `send_message()`. */
export const messageRowSchema = z.object({
  id: z.string(),
  body: z.string(),
  is_mine: z.boolean(),
  created_at: z.string(),
});

/** One row of `get_blocked_users()`. */
export const blockedUserRowSchema = z.object({
  user_id: z.string(),
  username: z.string(),
  avatar_url: z.string().nullable(),
});

/** One entry of `get_conversation_details().category_stats`. */
export const categoryMatchSchema = z.object({
  slug: z.string(),
  name: z.string(),
  emoji: z.string().nullable(),
  common: z.coerce.number(),
  same: z.coerce.number(),
  pct: z.coerce.number().nullable(),
});

/** The row of `get_conversation_details()`. `numeric` may arrive as a string. */
export const conversationDetailsRowSchema = z.object({
  user_id: z.string(),
  username: z.string(),
  display_name: z.string().nullable(),
  avatar_url: z.string().nullable(),
  overall_pct: z.coerce.number().nullable(),
  total_common: z.coerce.number(),
  category_stats: z.array(categoryMatchSchema),
});

/** The message box; an empty message disables "send" instead of an error. */
export const messageDraftSchema = z.object({
  body: z.string().trim().min(1).max(MESSAGE_MAX),
});
