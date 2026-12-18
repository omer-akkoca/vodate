import type { Conversation, Message } from "../../types";
import {
  CONVERSATIONS_PAGE_SIZE,
  getNextConversationsPage,
  getNextMessagesPage,
  MESSAGES_PAGE_SIZE,
  removeMessage,
  upsertMessage,
} from "../paging";

const message = (id: string, body = id): Message => ({
  id,
  body,
  isMine: true,
  createdAt: `2026-01-01T00:00:00.${id}`,
});

const conversation = (id: string): Conversation => ({
  id,
  userId: id,
  username: id,
  avatarUrl: null,
  isPending: false,
  lastMessage: "",
  isLastMessageMine: false,
  lastMessageAt: `at-${id}`,
  unreadCount: 0,
});

describe("next page cursors", () => {
  it("point at the last row of a full page", () => {
    const messages = Array.from({ length: MESSAGES_PAGE_SIZE }, (_, i) =>
      message(String(i)),
    );
    expect(getNextMessagesPage(messages)).toEqual({
      before: messages.at(-1)?.createdAt,
      beforeId: "29",
    });
    const conversations = Array.from(
      { length: CONVERSATIONS_PAGE_SIZE },
      (_, i) => conversation(String(i)),
    );
    expect(getNextConversationsPage(conversations)).toEqual({
      before: "at-19",
      beforeId: "19",
    });
  });

  it("are undefined after a short or empty page", () => {
    expect(getNextMessagesPage([message("1")])).toBeUndefined();
    expect(getNextMessagesPage([])).toBeUndefined();
    expect(getNextConversationsPage([conversation("1")])).toBeUndefined();
  });
});

describe("upsertMessage", () => {
  it("starts a thread that has no data yet", () => {
    expect(upsertMessage(undefined, message("1"))).toEqual({
      pages: [[message("1")]],
      pageParams: [undefined],
    });
  });

  it("adds a new message at the newest end", () => {
    const data = { pages: [[message("2")], [message("1")]], pageParams: [] };
    expect(upsertMessage(data, message("3")).pages).toEqual([
      [message("3"), message("2")],
      [message("1")],
    ]);
  });

  it("replaces a message with the same id in place", () => {
    const data = { pages: [[message("2")], [message("1")]], pageParams: [] };
    expect(upsertMessage(data, message("1", "new")).pages).toEqual([
      [message("2")],
      [message("1", "new")],
    ]);
  });
});

describe("removeMessage", () => {
  it("removes only that message", () => {
    const data = { pages: [[message("2"), message("1")]], pageParams: [] };
    expect(removeMessage(data, "2")?.pages).toEqual([[message("1")]]);
    expect(removeMessage(undefined, "2")).toBeUndefined();
  });
});
