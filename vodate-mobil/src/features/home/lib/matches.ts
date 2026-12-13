import type { z } from "zod";

import type { matchRowSchema } from "../schemas/matches.schema";
import type { Match } from "../types";

/** `find_matches` row → app model. */
export const toMatch = (row: z.infer<typeof matchRowSchema>): Match => ({
  userId: row.user_id,
  username: row.username,
  avatarUrl: row.avatar_url,
  overallPct: row.overall_pct,
  totalCommon: row.total_common,
  categoryStats: row.category_stats ?? [],
});
