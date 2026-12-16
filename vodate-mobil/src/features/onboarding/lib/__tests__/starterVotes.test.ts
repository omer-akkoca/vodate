import type { ExploreEvent } from "@src/features/explore";

import type { StarterVotes } from "../../types";
import {
  getStarterProgress,
  markStarterEventAnswered,
  orderByIds,
  splitStarterEvents,
} from "../starterVotes";

const makeEvent = (id: string): ExploreEvent => ({
  id,
  title: null,
  summary: null,
  category: null,
  totalVotes: 0,
  sides: [],
  votingOpen: true,
  tweet: {
    id: `tweet-${id}`,
    url: "https://x.com/i/status/1",
    tweetedAt: "2026-12-01T00:00:00Z",
    authorName: null,
    authorUsername: "user",
    authorAvatar: null,
    segments: [],
    isEdited: false,
    media: [],
  },
});

describe("splitStarterEvents", () => {
  it("keeps unvoted ids in starter order and counts the voted ones", () => {
    expect(splitStarterEvents(["a", "b", "c", "d"], ["c", "a"])).toEqual({
      answeredCount: 2,
      remainingIds: ["b", "d"],
    });
  });

  it("ignores votes on events that are not starter events", () => {
    expect(splitStarterEvents(["a", "b"], ["x"])).toEqual({
      answeredCount: 0,
      remainingIds: ["a", "b"],
    });
  });

  it("returns nothing left when every starter event is voted", () => {
    expect(splitStarterEvents(["a"], ["a"])).toEqual({
      answeredCount: 1,
      remainingIds: [],
    });
  });
});

describe("orderByIds", () => {
  it("orders items by the id list and drops missing ones", () => {
    const items = [{ id: "c" }, { id: "a" }, { id: "z" }];
    expect(orderByIds(items, ["a", "b", "c"])).toEqual([
      { id: "a" },
      { id: "c" },
    ]);
  });
});

describe("markStarterEventAnswered", () => {
  const state: StarterVotes = {
    answeredCount: 5,
    events: [makeEvent("a"), makeEvent("b")],
  };

  it("removes the event and counts it as answered", () => {
    const next = markStarterEventAnswered(state, "a");
    expect(next.answeredCount).toBe(6);
    expect(next.events.map((event) => event.id)).toEqual(["b"]);
  });

  it("returns the same state for an unknown event", () => {
    expect(markStarterEventAnswered(state, "x")).toBe(state);
  });
});

describe("getStarterProgress", () => {
  it("shows the event on screen after the answered ones", () => {
    expect(
      getStarterProgress({
        answeredCount: 5,
        events: Array.from({ length: 6 }, (_, i) => makeEvent(String(i))),
      }),
    ).toEqual({ current: 6, total: 11 });
  });

  it("starts at 1 for a new user", () => {
    expect(
      getStarterProgress({ answeredCount: 0, events: [makeEvent("a")] }),
    ).toEqual({ current: 1, total: 1 });
  });

  it("stays at the total once everything is answered", () => {
    expect(getStarterProgress({ answeredCount: 11, events: [] })).toEqual({
      current: 11,
      total: 11,
    });
  });
});
