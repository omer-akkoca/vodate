import type { MatchFilters } from "../types";

export const homeKeys = {
  all: ["home"] as const,
  monthlyLeaderboard: () => [...homeKeys.all, "monthlyLeaderboard"] as const,
  cityChampions: () => [...homeKeys.all, "cityChampions"] as const,
  categories: () => [...homeKeys.all, "categories"] as const,
  matches: (filters: MatchFilters) =>
    [...homeKeys.all, "matches", filters] as const,
};
