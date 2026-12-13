import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { authActions } from "@src/features/auth";

import {
  AGE_SLIDER_MAX,
  AGE_SLIDER_MIN,
  defaultMatchFilters,
  toThreshold,
} from "../lib/matchFilters";
import { matchFiltersSchema } from "../schemas/matches.schema";
import type { Gender, MatchFilters } from "../types";

const clampAge = (age: number) =>
  Math.min(AGE_SLIDER_MAX, Math.max(AGE_SLIDER_MIN, Math.round(age)));

export const matchFiltersSlice = createSlice({
  name: "matchFilters",
  initialState: defaultMatchFilters,
  reducers: {
    /** 0 removes the category's threshold. */
    thresholdChanged: (
      state,
      action: PayloadAction<{ slug: string; value: number }>,
    ) => {
      const value = toThreshold(action.payload.value);
      if (value === 0) delete state.thresholds[action.payload.slug];
      else state.thresholds[action.payload.slug] = value;
    },
    /** The last selected gender can't be removed. */
    genderToggled: (state, action: PayloadAction<Gender>) => {
      const index = state.genders.indexOf(action.payload);
      if (index === -1) state.genders.push(action.payload);
      else if (state.genders.length > 1) state.genders.splice(index, 1);
    },
    ageRangeChanged: (
      state,
      action: PayloadAction<{ min: number; max: number }>,
    ) => {
      const min = clampAge(action.payload.min);
      const max = clampAge(action.payload.max);
      state.minAge = Math.min(min, max);
      state.maxAge = Math.max(min, max);
    },
    reset: () => defaultMatchFilters,
    /** Replaces everything at once (the sheet's "Apply"). */
    applied: (_state, action: PayloadAction<MatchFilters>) => action.payload,
  },
  extraReducers: (builder) => {
    builder
      .addCase(authActions.signedOut, () => defaultMatchFilters)
      .addMatcher(
        (action) =>
          authActions.sessionChanged.match(action) && action.payload === null,
        () => defaultMatchFilters,
      );
  },
  selectors: {
    selectMatchFilters: (state) => state,
  },
});

/** The part of the root state this feature knows about. */
export type MatchFiltersRootState = {
  [matchFiltersSlice.reducerPath]: MatchFilters;
};

export const matchFiltersReducer = matchFiltersSlice.reducer;
export const matchFiltersActions = matchFiltersSlice.actions;
export const { selectMatchFilters } = matchFiltersSlice.selectors;

/** Validates filters read back from storage; `null` if unusable. */
export const parseMatchFilters = (raw: unknown): MatchFilters | null => {
  const result = matchFiltersSchema.safeParse(raw);
  return result.success ? result.data : null;
};
