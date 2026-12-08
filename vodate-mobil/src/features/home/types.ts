import type { z } from "zod";

import type { leaderboardRowSchema } from "./schemas/leaderboard.schema";

export type LeaderboardRow = z.infer<typeof leaderboardRowSchema>;

export interface LeaderboardEntry {
  userId: string;
  username: string;
  avatarUrl: string | null;
  score: number;
  /** Shared on equal scores (1, 2, 2, 4). */
  rank: number;
  isMe: boolean;
}

export interface Leaderboard {
  /** The month the server scored, as a local date on its first day. */
  month: Date;
  /** Top scorers in list order. */
  top: LeaderboardEntry[];
  /** The signed-in user's row when they're outside `top`, otherwise `null`. */
  me: LeaderboardEntry | null;
}
