export const exploreKeys = {
  all: ["explore"] as const,
  publishedEvents: () => [...exploreKeys.all, "events", "published"] as const,
};
