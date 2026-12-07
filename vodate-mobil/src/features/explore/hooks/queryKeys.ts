export const exploreKeys = {
  all: ["explore"] as const,
  publishedEvents: () => [...exploreKeys.all, "events", "published"] as const,
  eventResults: (eventId: string) =>
    [...exploreKeys.all, "events", eventId, "results"] as const,
};
