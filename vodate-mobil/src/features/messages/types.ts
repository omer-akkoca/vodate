import type { z } from "zod";

import type { REPORT_REASONS } from "./lib/reportReasons";
import type {
  messageDraftSchema,
  viewerStateSchema,
} from "./schemas/messages.schema";

/** "chats": accepted ones and requests I sent. "requests": ones I received. */
export type ConversationKind = "chats" | "requests";

export type ViewerState = z.infer<typeof viewerStateSchema>;
export type MessageDraft = z.infer<typeof messageDraftSchema>;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** A row of the conversation list. */
export interface Conversation {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string | null;
  /** A request that hasn't been accepted (yet). */
  isPending: boolean;
  lastMessage: string;
  isLastMessageMine: boolean;
  /** As sent by the server: also the paging cursor, so kept at full precision. */
  lastMessageAt: string;
  unreadCount: number;
}

/** The other user of a thread and what can be done in it. */
export interface Thread {
  userId: string;
  username: string;
  avatarUrl: string | null;
  /** `null` until the first message is sent. */
  conversationId: string | null;
  viewerState: ViewerState;
}

export interface Message {
  id: string;
  body: string;
  isMine: boolean;
  /** As sent by the server: also the paging cursor, so kept at full precision. */
  createdAt: string;
}

/** Where the next (older) page starts. */
export interface PageCursor {
  before: string;
  beforeId: string;
}

export interface BlockedUser {
  userId: string;
  username: string;
  avatarUrl: string | null;
}

export type ThreadItem =
  | { type: "day"; key: string; date: Date }
  | { type: "message"; key: string; message: Message; date: Date };
