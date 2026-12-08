import { supabase } from "@src/core/supabase/client";

import { toLeaderboard } from "../lib/leaderboard";
import { monthlyLeaderboardSchema } from "../schemas/leaderboard.schema";
import type { Leaderboard } from "../types";

export const getMonthlyLeaderboard = async (): Promise<Leaderboard> => {
  const { data, error } = await supabase.rpc("get_monthly_leaderboard");
  if (error) throw error;
  const { month, entries } = monthlyLeaderboardSchema.parse(data);
  return toLeaderboard(month, entries);
};
