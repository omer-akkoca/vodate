import { toAppNotification, toNotificationsPage } from "../mappers";
import type { NotificationRow } from "../mappers";
import { getNextNotificationsPage, NOTIFICATIONS_PAGE_SIZE } from "../paging";

const row = (overrides: Partial<NotificationRow> = {}): NotificationRow => ({
  id: "n1",
  type: "message_request",
  created_at: "2026-12-20T10:00:00Z",
  is_read: false,
  actor_id: "u1",
  actor_username: "ayse",
  actor_avatar_url: null,
  event_id: null,
  event_title: null,
  ...overrides,
});

describe("toAppNotification", () => {
  it("maps a message notification", () => {
    expect(toAppNotification(row())).toEqual({
      id: "n1",
      type: "message_request",
      createdAt: "2026-12-20T10:00:00Z",
      isRead: false,
      actor: { id: "u1", username: "ayse", avatarUrl: null },
      event: null,
    });
  });

  it("maps a debate notification", () => {
    expect(
      toAppNotification(
        row({
          type: "new_event",
          actor_id: null,
          actor_username: null,
          event_id: "e1",
          event_title: "X mi Y mi?",
          is_read: true,
        }),
      ),
    ).toMatchObject({
      type: "new_event",
      isRead: true,
      actor: null,
      event: { id: "e1", title: "X mi Y mi?" },
    });
  });

  it("drops unknown types", () => {
    expect(toAppNotification(row({ type: "promo" }))).toBeNull();
  });
});

describe("toNotificationsPage", () => {
  it("keeps the raw count and last cursor even when rows are dropped", () => {
    const page = toNotificationsPage([
      row({ id: "a" }),
      row({ id: "b", type: "promo", created_at: "2026-12-19T00:00:00Z" }),
    ]);
    expect(page.items.map(({ id }) => id)).toEqual(["a"]);
    expect(page.rawCount).toBe(2);
    expect(page.last).toEqual({
      before: "2026-12-19T00:00:00Z",
      beforeId: "b",
    });
  });

  it("has no cursor when empty", () => {
    expect(toNotificationsPage([])).toEqual({
      items: [],
      rawCount: 0,
      last: null,
    });
  });
});

describe("getNextNotificationsPage", () => {
  it("continues after a full page", () => {
    const rows = Array.from({ length: NOTIFICATIONS_PAGE_SIZE }, (_, i) =>
      row({ id: `n${i}` }),
    );
    expect(getNextNotificationsPage(toNotificationsPage(rows))).toEqual({
      before: "2026-12-20T10:00:00Z",
      beforeId: `n${NOTIFICATIONS_PAGE_SIZE - 1}`,
    });
  });

  it("stops after a short page", () => {
    expect(
      getNextNotificationsPage(toNotificationsPage([row()])),
    ).toBeUndefined();
  });
});
