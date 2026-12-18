import type { InfiniteData } from "@tanstack/react-query";

import type { Conversation, Message, PageCursor } from "../types";

/** Page sizes of `get_conversations` and `get_messages`. */
export const CONVERSATIONS_PAGE_SIZE = 20;
export const MESSAGES_PAGE_SIZE = 30;

/** Pages of a thread, newest message first. */
export type MessagePages = InfiniteData<Message[], PageCursor | undefined>;

export const getNextConversationsPage = (
  lastPage: Conversation[],
): PageCursor | undefined => {
  const last = lastPage.at(-1);
  if (!last || lastPage.length < CONVERSATIONS_PAGE_SIZE) return undefined;
  return { before: last.lastMessageAt, beforeId: last.id };
};

export const getNextMessagesPage = (
  lastPage: Message[],
): PageCursor | undefined => {
  const last = lastPage.at(-1);
  if (!last || lastPage.length < MESSAGES_PAGE_SIZE) return undefined;
  return { before: last.createdAt, beforeId: last.id };
};

/** Puts a message at the newest end, or replaces the one with the same id. */
export const upsertMessage = (
  data: MessagePages | undefined,
  message: Message,
): MessagePages => {
  if (!data || data.pages.length === 0) {
    return { pages: [[message]], pageParams: [undefined] };
  }
  const exists = data.pages.some((page) =>
    page.some(({ id }) => id === message.id),
  );
  if (exists) {
    return {
      ...data,
      pages: data.pages.map((page) =>
        page.map((item) => (item.id === message.id ? message : item)),
      ),
    };
  }
  const [first = [], ...rest] = data.pages;
  return { ...data, pages: [[message, ...first], ...rest] };
};

export const removeMessage = (
  data: MessagePages | undefined,
  id: string,
): MessagePages | undefined =>
  data && {
    ...data,
    pages: data.pages.map((page) => page.filter((item) => item.id !== id)),
  };
