import { z } from "zod";

/** One row of `get_city_champions()`: a province's all-time top scorer. */
export const cityChampionRowSchema = z.object({
  province_id: z.number().int(),
  user_id: z.string(),
  username: z.string().nullable(),
  display_name: z.string().nullable(),
  avatar_url: z.string().nullable(),
  score: z.number(),
  is_me: z.boolean(),
});

export const cityChampionsSchema = z.array(cityChampionRowSchema);
