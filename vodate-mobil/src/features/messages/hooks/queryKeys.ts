import type { ConversationKind } from "../types";

export const messagesKeys = {
  all: ["messages"] as const,
  conversations: (kind: ConversationKind) =>
    [...messagesKeys.all, "conversations", kind] as const,
  /** Thread keys use the other user's id: there's no conversation at first. */
  thread: (userId: string) => [...messagesKeys.all, "thread", userId] as const,
  details: (userId: string) =>
    [...messagesKeys.all, "details", userId] as const,
  messages: (userId: string) =>
    [...messagesKeys.all, "messages", userId] as const,
  unreadCount: () => [...messagesKeys.all, "unreadCount"] as const,
  blockedUsers: () => [...messagesKeys.all, "blockedUsers"] as const,
};
