import { useReducer } from "react";

import {
  matchFiltersActions,
  matchFiltersReducer,
} from "../store/matchFilters.slice";
import type { Gender } from "../types";
import { useMatchFilters } from "./useMatchFilters";

/**
 * Editable copy of the saved filters for the filter sheet. Uses the slice's
 * reducer locally, so nothing is saved or fetched until `apply()`; closing the
 * sheet without applying drops the changes.
 */
export const useMatchFiltersDraft = () => {
  const { filters: saved, apply } = useMatchFilters();
  const [draft, dispatch] = useReducer(matchFiltersReducer, saved);

  return {
    draft,
    setThreshold: (slug: string, value: number) =>
      dispatch(matchFiltersActions.thresholdChanged({ slug, value })),
    toggleGender: (gender: Gender) =>
      dispatch(matchFiltersActions.genderToggled(gender)),
    setAgeRange: (min: number, max: number) =>
      dispatch(matchFiltersActions.ageRangeChanged({ min, max })),
    reset: () => dispatch(matchFiltersActions.reset()),
    apply: () => apply(draft),
  };
};
