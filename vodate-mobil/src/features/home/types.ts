import type { z } from "zod";

import type {
  Database,
  Enums,
  Tables,
} from "@src/core/supabase/database.types";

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

export type Gender = Enums<"gender">;

/** A category users can set a match threshold for. */
export type Category = Pick<Tables<"categories">, "slug" | "name" | "emoji">;

/**
 * Match filters, kept on the device only and sent with every request.
 * `maxAge === AGE_SLIDER_MAX` means "no upper limit" ("65+").
 */
export interface MatchFilters {
  /** Category slug → minimum agreement (1–100). Unset categories are absent. */
  thresholds: Record<string, number>;
  /** At least one. */
  genders: Gender[];
  minAge: number;
  maxAge: number;
}

/** Arguments of the `find_matches` RPC. */
export type FindMatchesParams = Required<
  Omit<Database["public"]["Functions"]["find_matches"]["Args"], "p_thresholds">
> & {
  /** Category slug → threshold (1–100). */
  p_thresholds: Record<string, number>;
};

export interface MatchCategoryStat {
  slug: string;
  /** Events both users voted on in this category. */
  common: number;
  /** Of those, how many on the same side. */
  same: number;
  /** 0–100. */
  pct: number;
}

export interface Match {
  userId: string;
  username: string;
  avatarUrl: string | null;
  /** 0–100. */
  overallPct: number;
  totalCommon: number;
  /** Only the categories that have a threshold. */
  categoryStats: MatchCategoryStat[];
}

export interface NativeSliderProps {
  value: number;
  min: number;
  max: number;
  /** While dragging. */
  onValueChange: (value: number) => void;
  /** When the user lets go. */
  onCommit: () => void;
  /** The thumb can't go past these (the track still spans `min..max`). */
  lowerLimit?: number;
  upperLimit?: number;
}

export interface AgeRangeSliderProps {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
  /** Formats an age for the visible labels ("65+"). */
  formatAge: (age: number) => string;
  minLabel: string;
  maxLabel: string;
}
