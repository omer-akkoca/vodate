import type { z } from "zod";

import type { cityChampionRowSchema } from "./schemas/cityChampions.schema";
import type { leaderboardRowSchema } from "./schemas/leaderboard.schema";

export type LeaderboardRow = z.infer<typeof leaderboardRowSchema>;
export type CityChampionRow = z.infer<typeof cityChampionRowSchema>;

/** A province's all-time top scorer. */
export interface CityChampion {
  /** Plate code, same as `provinces.id`. */
  provinceId: number;
  userId: string;
  username: string;
  /** `null` when the user hasn't set one. */
  displayName: string | null;
  avatarUrl: string | null;
  score: number;
  isMe: boolean;
}

/** Champions keyed by province id; provinces without one are absent. */
export type CityChampions = ReadonlyMap<number, CityChampion>;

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
