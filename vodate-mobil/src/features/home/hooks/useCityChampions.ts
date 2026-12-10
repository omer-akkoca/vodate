import { useQuery } from "@tanstack/react-query";

import { getCityChampions } from "../api/cityChampions.api";
import type { CityChampions } from "../types";
import { homeKeys } from "./queryKeys";

const EMPTY: CityChampions = new Map();

/**
 * All-time champion of each province. The map has no pull-to-refresh (its
 * pan gesture would fight it), so data goes stale after a minute and the
 * next visit refetches.
 */
export const useCityChampions = () => {
  const query = useQuery({
    queryKey: homeKeys.cityChampions(),
    queryFn: getCityChampions,
    staleTime: 60_000,
  });

  return {
    champions: query.data ?? EMPTY,
    isLoading: query.isLoading,
    isError: query.isError && !query.data,
  };
};
