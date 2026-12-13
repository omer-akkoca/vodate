import { useQuery } from "@tanstack/react-query";

import { getCategories } from "../api/matches.api";
import type { Category } from "../types";
import { homeKeys } from "./queryKeys";

const EMPTY: Category[] = [];

/** Categories for the threshold sliders; admins rarely change them. */
export const useCategories = () => {
  const query = useQuery({
    queryKey: homeKeys.categories(),
    queryFn: getCategories,
    staleTime: 10 * 60_000,
  });

  return {
    categories: query.data ?? EMPTY,
    isLoading: query.isLoading,
    isError: query.isError && !query.data,
    retry: () => void query.refetch(),
  };
};
