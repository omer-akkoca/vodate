import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { themeStateSchema } from "../schemas/theme.schema";
import type { ThemePreference, ThemeState } from "../types";

const initialState: ThemeState = { preference: "system" };

/** Device preference: unlike user slices, it survives sign-out. */
export const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    preferenceChanged: (state, action: PayloadAction<ThemePreference>) => {
      state.preference = action.payload;
    },
  },
  selectors: {
    selectThemePreference: (state) => state.preference,
  },
});

/** The part of the root state this feature knows about. */
export type ThemeRootState = { [themeSlice.reducerPath]: ThemeState };

export const themeReducer = themeSlice.reducer;
export const themeActions = themeSlice.actions;
export const { selectThemePreference } = themeSlice.selectors;

/** Validates the theme read back from storage; `null` if unusable. */
export const parseThemeState = (raw: unknown): ThemeState | null => {
  const result = themeStateSchema.safeParse(raw);
  return result.success ? result.data : null;
};
