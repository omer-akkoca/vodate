import { supabase } from "@src/core/supabase/client";

import { toCityChampions } from "../lib/cityChampions";
import { cityChampionsSchema } from "../schemas/cityChampions.schema";
import type { CityChampions } from "../types";

/** Each province's all-time top scorer (see `get_city_champions`). */
export const getCityChampions = async (): Promise<CityChampions> => {
  const { data, error } = await supabase.rpc("get_city_champions");
  if (error) throw error;
  return toCityChampions(cityChampionsSchema.parse(data));
};
