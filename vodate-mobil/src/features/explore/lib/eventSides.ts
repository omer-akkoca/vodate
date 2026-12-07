import type { EventSide, SideRow } from "../types";

/** Card-ready sides ordered by `position` (ties broken by `id`). */
export const toEventSides = (rows: readonly SideRow[]): EventSide[] =>
  [...rows]
    .sort((a, b) => a.position - b.position || a.id.localeCompare(b.id))
    .map(({ id, name }) => ({ id, name }));
