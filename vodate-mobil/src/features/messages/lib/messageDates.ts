import type { Message, ThreadItem } from "../types";

/** Server timestamp → `Date`; drops the microseconds `Date` can't hold. */
export const parseTimestamp = (timestamp: string): Date =>
  new Date(timestamp.replace(/(\.\d{3})\d+/, "$1"));

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const isSameDay = (a: Date, b: Date): boolean =>
  startOfDay(a) === startOfDay(b);

/** How a day is named relative to `now`, in local time. */
export const getDayKind = (
  date: Date,
  now: Date = new Date(),
): "today" | "yesterday" | "other" => {
  if (isSameDay(date, now)) return "today";
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1,
  );
  return isSameDay(date, yesterday) ? "yesterday" : "other";
};

/** Newest-first messages → oldest-first rows with a separator per day. */
export const toThreadItems = (messages: readonly Message[]): ThreadItem[] => {
  const items: ThreadItem[] = [];
  let previous: Date | null = null;
  for (const message of [...messages].reverse()) {
    const date = parseTimestamp(message.createdAt);
    if (!previous || !isSameDay(previous, date)) {
      items.push({ type: "day", key: `day-${startOfDay(date)}`, date });
    }
    items.push({ type: "message", key: message.id, message, date });
    previous = date;
  }
  return items;
};
