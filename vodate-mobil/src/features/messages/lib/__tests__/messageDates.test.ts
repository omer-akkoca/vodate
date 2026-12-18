import type { Message } from "../../types";
import { getDayKind, parseTimestamp, toThreadItems } from "../messageDates";

const at = (id: string, date: Date): Message => ({
  id,
  body: id,
  isMine: true,
  createdAt: date.toISOString(),
});

describe("parseTimestamp", () => {
  it("drops microseconds", () => {
    expect(
      parseTimestamp("2026-12-17T19:03:20.473123+00:00").toISOString(),
    ).toBe("2026-12-17T19:03:20.473Z");
  });

  it("accepts timestamps without a fraction", () => {
    expect(parseTimestamp("2026-12-17T19:03:20+00:00").toISOString()).toBe(
      "2026-12-17T19:03:20.000Z",
    );
  });
});

describe("getDayKind", () => {
  const now = new Date(2026, 0, 1, 0, 5);

  it("compares calendar days, not elapsed time", () => {
    expect(getDayKind(new Date(2026, 0, 1, 0, 1), now)).toBe("today");
    expect(getDayKind(new Date(2025, 11, 31, 23, 59), now)).toBe("yesterday");
    expect(getDayKind(new Date(2025, 11, 30, 23, 59), now)).toBe("other");
  });
});

describe("toThreadItems", () => {
  it("returns oldest first with one separator per day", () => {
    const items = toThreadItems([
      at("c", new Date(2026, 0, 2, 9)),
      at("b", new Date(2026, 0, 1, 12)),
      at("a", new Date(2026, 0, 1, 10)),
    ]);
    expect(
      items.map((item) => (item.type === "day" ? "day" : item.message.id)),
    ).toEqual(["day", "a", "b", "day", "c"]);
    expect(new Set(items.map((item) => item.key)).size).toBe(items.length);
  });

  it("is empty without messages", () => {
    expect(toThreadItems([])).toEqual([]);
  });
});
