import type { z } from "zod";

import type {
  blockedUserRowSchema,
  conversationDetailsRowSchema,
  conversationRowSchema,
  messageRowSchema,
  threadRowSchema,
} from "../schemas/messages.schema";
import type {
  BlockedUser,
  Conversation,
  ConversationDetails,
  Message,
  Thread,
} from "../types";

export const toConversation = (
  row: z.infer<typeof conversationRowSchema>,
): Conversation => ({
  id: row.conversation_id,
  userId: row.user_id,
  username: row.username,
  avatarUrl: row.avatar_url,
  isPending: row.is_pending,
  lastMessage: row.last_message,
  isLastMessageMine: row.last_message_is_mine,
  lastMessageAt: row.last_message_at,
  unreadCount: row.unread_count,
});

export const toThread = (row: z.infer<typeof threadRowSchema>): Thread => ({
  userId: row.user_id,
  username: row.username,
  avatarUrl: row.avatar_url,
  conversationId: row.conversation_id,
  viewerState: row.viewer_state,
});

export const toMessage = (row: z.infer<typeof messageRowSchema>): Message => ({
  id: row.id,
  body: row.body,
  isMine: row.is_mine,
  createdAt: row.created_at,
});

export const toBlockedUser = (
  row: z.infer<typeof blockedUserRowSchema>,
): BlockedUser => ({
  userId: row.user_id,
  username: row.username,
  avatarUrl: row.avatar_url,
});

export const toConversationDetails = (
  row: z.infer<typeof conversationDetailsRowSchema>,
): ConversationDetails => ({
  userId: row.user_id,
  username: row.username,
  displayName: row.display_name,
  avatarUrl: row.avatar_url,
  overallPct: row.overall_pct,
  totalCommon: row.total_common,
  categories: row.category_stats,
});
