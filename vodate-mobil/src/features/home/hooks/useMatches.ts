import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { findMatches } from "../api/matches.api";
import { mapMatchError } from "../lib/mapMatchError";
import {
  getNextMatchesPage,
  hasThreshold,
  toFindMatchesParams,
} from "../lib/matchFilters";
import { homeKeys } from "./queryKeys";
import { useMatchFilters } from "./useMatchFilters";

/**
 * Paged `find_matches` results for the saved filters. Nothing is requested
 * until at least one category has a threshold.
 */
export const useMatches = () => {
  const { filters } = useMatchFilters();
  const needsThreshold = !hasThreshold(filters);

  const query = useInfiniteQuery({
    queryKey: homeKeys.matches(filters),
    queryFn: ({ pageParam }) =>
      findMatches(toFindMatchesParams(filters, pageParam)),
    initialPageParam: 0,
    getNextPageParam: getNextMatchesPage,
    enabled: !needsThreshold,
    staleTime: 60_000,
  });

  const matches = useMemo(() => query.data?.pages.flat() ?? [], [query.data]);

  // Only a user-started refresh shows the pull-to-refresh spinner.
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refresh = async () => {
    setIsRefreshing(true);
    try {
      await query.refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const loadMore = () => {
    if (query.hasNextPage && !query.isFetchingNextPage && !query.isError) {
      void query.fetchNextPage();
    }
  };

  return {
    matches,
    needsThreshold,
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    errorKey: query.error ? mapMatchError(query.error) : null,
    isRefreshing,
    refresh: () => void refresh(),
    loadMore,
  };
};
