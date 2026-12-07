import type { EventsCursor } from "../types";

export const EVENTS_PAGE_SIZE = 10;

/**
 * PostgREST `or` filter for rows strictly after the cursor in
 * `created_at desc, id desc` order. Values are quoted so timestamps
 * containing `:` or `+` are parsed as a single value.
 */
export const buildCursorFilter = ({ createdAt, id }: EventsCursor): string =>
  `created_at.lt."${createdAt}",and(created_at.eq."${createdAt}",id.lt."${id}")`;

/** Cursor for the next page, or `undefined` when the page was not full. */
export const getNextCursor = (
  page: readonly { id: string; created_at: string }[],
  pageSize: number = EVENTS_PAGE_SIZE,
): EventsCursor | undefined => {
  if (page.length < pageSize) return undefined;
  const last = page[page.length - 1];
  return { createdAt: last.created_at, id: last.id };
};
