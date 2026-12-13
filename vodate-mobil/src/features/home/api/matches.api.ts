import { supabase } from "@src/core/supabase/client";

import { toMatch } from "../lib/matches";
import { categorySchema, matchRowsSchema } from "../schemas/matches.schema";
import type { Category, FindMatchesParams, Match } from "../types";

/** Active categories in admin-defined order. */
export const getCategories = async (): Promise<Category[]> => {
  const { data, error } = await supabase
    .from("categories")
    .select("slug, name, emoji")
    .eq("is_active", true)
    .order("position");
  if (error) throw error;
  return categorySchema.array().parse(data);
};

/** One page of matches; sorted by the server. Errors carry a code in `message`. */
export const findMatches = async (
  params: FindMatchesParams,
): Promise<Match[]> => {
  const { data, error } = await supabase.rpc("find_matches", params);
  if (error) throw error;
  return matchRowsSchema.parse(data).map(toMatch);
};
