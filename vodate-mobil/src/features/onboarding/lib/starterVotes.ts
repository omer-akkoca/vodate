import type { StarterVotes } from "../types";

/** Starter events split into already-voted ones and the ones left, in order. */
export const splitStarterEvents = (
  starterIds: readonly string[],
  votedIds: readonly string[],
): { answeredCount: number; remainingIds: string[] } => {
  const voted = new Set(votedIds);
  const remainingIds = starterIds.filter((id) => !voted.has(id));
  return {
    answeredCount: starterIds.length - remainingIds.length,
    remainingIds,
  };
};

/** `items` in the order of `ids`; items whose id is not listed are dropped. */
export const orderByIds = <T extends { id: string }>(
  items: readonly T[],
  ids: readonly string[],
): T[] => {
  const byId = new Map(items.map((item) => [item.id, item]));
  return ids.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
};

/** Marks `eventId` as answered: it leaves the queue and counts as done. */
export const markStarterEventAnswered = (
  state: StarterVotes,
  eventId: string,
): StarterVotes => {
  const events = state.events.filter((event) => event.id !== eventId);
  if (events.length === state.events.length) return state;
  return { answeredCount: state.answeredCount + 1, events };
};

/**
 * "current / total" for the header. `current` is the event on screen
 * (1-based); once everything is answered it stays at `total`.
 */
export const getStarterProgress = (
  state: StarterVotes,
): { current: number; total: number } => {
  const total = state.answeredCount + state.events.length;
  return {
    current: Math.min(state.answeredCount + 1, total),
    total,
  };
};
