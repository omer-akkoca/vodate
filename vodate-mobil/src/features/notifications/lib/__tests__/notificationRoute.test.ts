import {
  notificationRoute,
  parsePushData,
  pushRoute,
  shouldPresentPush,
} from "../notificationRoute";

const USER_ID = "3f1c2b6a-8d4e-4f3a-9b2c-1a2b3c4d5e6f";
const EVENT_ID = "7a8b9c0d-1e2f-4a3b-8c4d-5e6f7a8b9c0d";

describe("parsePushData", () => {
  it("accepts our payloads", () => {
    expect(parsePushData({ type: "new_message", userId: USER_ID })).toEqual({
      type: "new_message",
      userId: USER_ID,
    });
    expect(parsePushData({ type: "new_event", eventId: EVENT_ID })).toEqual({
      type: "new_event",
      eventId: EVENT_ID,
    });
  });

  it("rejects anything else", () => {
    expect(parsePushData({ type: "promo" })).toBeNull();
    expect(parsePushData({ type: "new_message", userId: "x" })).toBeNull();
    expect(parsePushData(null)).toBeNull();
  });
});

describe("notificationRoute", () => {
  it("opens the conversation for message notifications", () => {
    for (const type of [
      "message_request",
      "new_message",
      "request_accepted",
    ] as const) {
      expect(notificationRoute(type, USER_ID)).toEqual({
        pathname: "/messages/[userId]",
        params: { userId: USER_ID },
      });
    }
  });

  it("needs a user for message notifications", () => {
    expect(notificationRoute("new_message", null)).toBeNull();
  });

  it("opens explore for debates", () => {
    expect(notificationRoute("new_event")).toBe("/explore");
  });
});

describe("pushRoute", () => {
  it("parses and routes", () => {
    expect(pushRoute({ type: "new_event", eventId: EVENT_ID })).toBe(
      "/explore",
    );
    expect(pushRoute({ foo: 1 })).toBeNull();
  });
});

describe("shouldPresentPush", () => {
  const message = { type: "new_message", userId: USER_ID };

  it("hides a message from the open conversation", () => {
    expect(shouldPresentPush(message, `/messages/${USER_ID}`)).toBe(false);
  });

  it("shows messages from other screens and conversations", () => {
    expect(shouldPresentPush(message, "/messages")).toBe(true);
    expect(shouldPresentPush(message, "/messages/other")).toBe(true);
  });

  it("always shows an accepted request and debates", () => {
    expect(
      shouldPresentPush(
        { type: "request_accepted", userId: USER_ID },
        `/messages/${USER_ID}`,
      ),
    ).toBe(true);
    expect(shouldPresentPush({ type: "new_event" }, "/explore")).toBe(true);
  });

  it("shows unknown payloads", () => {
    expect(shouldPresentPush(undefined, "/")).toBe(true);
  });
});
