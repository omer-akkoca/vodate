import { supabase } from "@src/core/supabase/client";

import {
  toConversation,
  toConversationDetails,
  toMessage,
  toThread,
} from "../lib/mappers";
import {
  conversationDetailsRowSchema,
  conversationRowSchema,
  messageRowSchema,
  threadRowSchema,
} from "../schemas/messages.schema";
import type {
  Conversation,
  ConversationDetails,
  ConversationKind,
  Message,
  PageCursor,
  Thread,
} from "../types";

// Errors of these functions carry a code in `message` (see mapMessageError).

/** One page of conversations, latest activity first. */
export const getConversations = async (
  kind: ConversationKind,
  cursor?: PageCursor,
): Promise<Conversation[]> => {
  const { data, error } = await supabase.rpc("get_conversations", {
    p_kind: kind,
    p_before: cursor?.before,
    p_before_id: cursor?.beforeId,
  });
  if (error) throw error;
  return conversationRowSchema.array().parse(data).map(toConversation);
};

/** The thread with a user, or `null` if there is no such user. */
export const getThread = async (userId: string): Promise<Thread | null> => {
  const { data, error } = await supabase.rpc("get_conversation_with", {
    p_user_id: userId,
  });
  if (error) throw error;
  const [row] = threadRowSchema.array().parse(data);
  return row ? toThread(row) : null;
};

/**
 * The other user with the signed-in user's agreement per category, or `null`
 * if there is no such user (or they can't be seen).
 */
export const getConversationDetails = async (
  userId: string,
): Promise<ConversationDetails | null> => {
  const { data, error } = await supabase.rpc("get_conversation_details", {
    p_user_id: userId,
  });
  if (error) throw error;
  const [row] = conversationDetailsRowSchema.array().parse(data);
  return row ? toConversationDetails(row) : null;
};

/** One page of messages, newest first. */
export const getMessages = async (
  conversationId: string,
  cursor?: PageCursor,
): Promise<Message[]> => {
  const { data, error } = await supabase.rpc("get_messages", {
    p_conversation_id: conversationId,
    p_before: cursor?.before,
    p_before_id: cursor?.beforeId,
  });
  if (error) throw error;
  return messageRowSchema.array().parse(data).map(toMessage);
};

export interface SendMessageParams {
  /** Client-generated UUID; resending with the same one doesn't duplicate. */
  id: string;
  recipientId: string;
  body: string;
}

export const sendMessage = async ({
  id,
  recipientId,
  body,
}: SendMessageParams): Promise<Message> => {
  const { data, error } = await supabase
    .rpc("send_message", {
      p_message_id: id,
      p_recipient_id: recipientId,
      p_body: body,
    })
    .single();
  if (error) throw error;
  return toMessage(messageRowSchema.parse(data));
};

export const respondToRequest = async (
  conversationId: string,
  accept: boolean,
): Promise<void> => {
  const { error } = await supabase.rpc("respond_message_request", {
    p_conversation_id: conversationId,
    p_accept: accept,
  });
  if (error) throw error;
};

/** Deletes every message the signed-in user sent in the conversation. */
export const deleteMyMessages = async (
  conversationId: string,
): Promise<void> => {
  const { error } = await supabase.rpc("delete_my_messages", {
    p_conversation_id: conversationId,
  });
  if (error) throw error;
};

/** Marks everything up to `readUntil` (a message's `createdAt`) as read. */
export const markConversationRead = async (
  conversationId: string,
  readUntil: string,
): Promise<void> => {
  const { error } = await supabase.rpc("mark_conversation_read", {
    p_conversation_id: conversationId,
    p_read_until: readUntil,
  });
  if (error) throw error;
};

/** Conversations with unread messages plus requests waiting for an answer. */
export const getUnreadCount = async (): Promise<number> => {
  const { data, error } = await supabase.rpc("get_unread_count");
  if (error) throw error;
  return data;
};
