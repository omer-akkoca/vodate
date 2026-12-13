import { useDispatch, useSelector } from "react-redux";

import {
  matchFiltersActions,
  selectMatchFilters,
  type MatchFiltersRootState,
} from "../store/matchFilters.slice";
import type { MatchFilters } from "../types";

/**
 * Saved match filters from Redux (persisted to MMKV by the store). Features
 * may not import `@src/store`, so this is the slice-scoped equivalent of
 * `useAppSelector` / `useAppDispatch`.
 */
export const useMatchFilters = () => {
  const filters =
    useSelector.withTypes<MatchFiltersRootState>()(selectMatchFilters);
  const dispatch = useDispatch();

  return {
    filters,
    apply: (next: MatchFilters) => dispatch(matchFiltersActions.applied(next)),
  };
};
