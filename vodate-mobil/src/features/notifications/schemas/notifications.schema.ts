import { z } from "zod";

export const notificationTypeSchema = z.enum([
  "message_request",
  "request_accepted",
  "new_event",
]);

/**
 * A row of `get_notifications`. Generated types mark the left-joined columns
 * as non-null; they are null for the other kind of notification.
 */
export const notificationRowSchema = z.object({
  id: z.string(),
  type: z.string(),
  created_at: z.string(),
  is_read: z.boolean(),
  actor_id: z.string().nullable(),
  actor_username: z.string().nullable(),
  actor_avatar_url: z.string().nullable(),
  event_id: z.string().nullable(),
  event_title: z.string().nullable(),
});

/** A push's `data`, as sent by the `send-push` Edge Function. */
export const pushDataSchema = z.object({
  type: z.enum([...notificationTypeSchema.options, "new_message"]),
  userId: z.uuid().optional(),
  eventId: z.uuid().optional(),
});

export const pushPromptStateSchema = z.object({
  hasPrompted: z.boolean(),
});
