import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { languageStateSchema } from "../schemas/language.schema";
import type { LanguagePreference, LanguageState } from "../types";

const initialState: LanguageState = { preference: "system" };

/** Device preference: unlike user slices, it survives sign-out. */
export const languageSlice = createSlice({
  name: "language",
  initialState,
  reducers: {
    preferenceChanged: (state, action: PayloadAction<LanguagePreference>) => {
      state.preference = action.payload;
    },
  },
  selectors: {
    selectLanguagePreference: (state) => state.preference,
  },
});

/** The part of the root state this feature knows about. */
export type LanguageRootState = {
  [languageSlice.reducerPath]: LanguageState;
};

export const languageReducer = languageSlice.reducer;
export const languageActions = languageSlice.actions;
export const { selectLanguagePreference } = languageSlice.selectors;

/** Validates the language read back from storage; `null` if unusable. */
export const parseLanguageState = (raw: unknown): LanguageState | null => {
  const result = languageStateSchema.safeParse(raw);
  return result.success ? result.data : null;
};
