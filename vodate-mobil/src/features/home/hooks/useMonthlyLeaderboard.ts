import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { formatMonthName } from "@src/shared/lib/format";

import { getMonthlyLeaderboard } from "../api/leaderboard.api";
import { homeKeys } from "./queryKeys";

/**
 * The current month's leaderboard (month chosen by the server). Fetched once
 * and kept for the session (cleared on sign-out); later visits reuse it and
 * only pull-to-refresh fetches again.
 */
export const useMonthlyLeaderboard = () => {
  const query = useQuery({
    queryKey: homeKeys.monthlyLeaderboard(),
    queryFn: getMonthlyLeaderboard,
    staleTime: Infinity,
    gcTime: Infinity,
  });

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

  return {
    monthName: query.data ? formatMonthName(query.data.month) : null,
    top: query.data?.top ?? [],
    me: query.data?.me ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    isRefreshing,
    refresh: () => void refresh(),
  };
};
