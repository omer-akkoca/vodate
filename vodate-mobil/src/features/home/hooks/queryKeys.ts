export const homeKeys = {
  all: ["home"] as const,
  monthlyLeaderboard: () => [...homeKeys.all, "monthlyLeaderboard"] as const,
};
