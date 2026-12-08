import type { Leaderboard, LeaderboardEntry, LeaderboardRow } from "../types";

export const LEADERBOARD_SIZE = 10;

const toEntry = (row: LeaderboardRow): LeaderboardEntry => ({
  userId: row.user_id,
  username: row.username ?? "",
  avatarUrl: row.avatar_url || null,
  score: row.score,
  rank: row.rank,
  isMe: row.is_me,
});

/** `YYYY-MM-DD` → local `Date` (avoids the UTC shift of `new Date(string)`). */
export const parseMonth = (month: string): Date => {
  const [year = 0, monthIndex = 1] = month.split("-").map(Number);
  return new Date(year, monthIndex - 1, 1);
};

/**
 * Splits the RPC entries (already in list order) into the top list and the
 * signed-in user's own row, which the server appends after the top list
 * when they're outside it.
 */
export const toLeaderboard = (
  month: string,
  rows: readonly LeaderboardRow[],
): Leaderboard => {
  const entries = rows.map(toEntry);
  const top = entries.slice(0, LEADERBOARD_SIZE);
  const me = entries.slice(LEADERBOARD_SIZE).find((entry) => entry.isMe);
  return { month: parseMonth(month), top, me: me ?? null };
};
