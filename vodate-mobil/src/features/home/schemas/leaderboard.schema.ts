import { z } from "zod";

/** One row of `get_monthly_leaderboard().entries`. */
export const leaderboardRowSchema = z.object({
  user_id: z.string(),
  username: z.string().nullable(),
  avatar_url: z.string().nullable(),
  score: z.number(),
  rank: z.number(),
  is_me: z.boolean(),
});

/** `get_monthly_leaderboard()` response; `month` is the server's `YYYY-MM-01`. */
export const monthlyLeaderboardSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  entries: z.array(leaderboardRowSchema),
});
