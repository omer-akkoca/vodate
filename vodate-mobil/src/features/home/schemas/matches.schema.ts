import { z } from "zod";

import { Constants } from "@src/core/supabase/database.types";

import {
  AGE_SLIDER_MAX,
  AGE_SLIDER_MIN,
  isMatchGender,
  THRESHOLD_MAX,
} from "../lib/matchFilters";

/** One row of `categories` (`slug, name, emoji`). */
export const categorySchema = z.object({
  slug: z.string(),
  name: z.string(),
  emoji: z.string().nullable(),
});

/** One entry of `find_matches().category_stats`. */
export const matchCategoryStatSchema = z.object({
  slug: z.string(),
  common: z.coerce.number(),
  same: z.coerce.number(),
  pct: z.coerce.number(),
});

/** One row of `find_matches()`. `numeric` columns may arrive as strings. */
export const matchRowSchema = z.object({
  user_id: z.string(),
  username: z.string(),
  avatar_url: z.string().nullable(),
  overall_pct: z.coerce.number(),
  total_common: z.coerce.number(),
  category_stats: z.array(matchCategoryStatSchema).nullable(),
});

export const matchRowsSchema = z.array(matchRowSchema);

const ageSchema = z.number().int().min(AGE_SLIDER_MIN).max(AGE_SLIDER_MAX);

/** Filters read back from device storage; anything else is discarded. */
export const matchFiltersSchema = z
  .object({
    thresholds: z.record(
      z.string(),
      z.number().int().min(1).max(THRESHOLD_MAX),
    ),
    // Older saves may still hold "other"; drop it, and the whole save if
    // nothing is left.
    genders: z
      .array(z.enum(Constants.public.Enums.gender))
      .transform((genders) => genders.filter(isMatchGender))
      .refine((genders) => genders.length > 0),
    minAge: ageSchema,
    maxAge: ageSchema,
  })
  .refine((filters) => filters.minAge <= filters.maxAge);
