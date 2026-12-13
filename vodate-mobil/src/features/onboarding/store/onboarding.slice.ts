import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { authActions } from "@src/features/auth";

import { onboardingDraftSchema } from "../schemas/onboardingDraft.schema";
import type { Gender, ProfileInfoDraft } from "../types";

export interface OnboardingState {
  gender: Gender | null;
  birthDate: string | null;
  profileInfo: ProfileInfoDraft | null;
}

const initialState: OnboardingState = {
  gender: null,
  birthDate: null,
  profileInfo: null,
};

export const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {
    genderSaved: (state, action: PayloadAction<Gender>) => {
      state.gender = action.payload;
    },
    birthDateSaved: (state, action: PayloadAction<string>) => {
      state.birthDate = action.payload;
    },
    profileInfoSaved: (state, action: PayloadAction<ProfileInfoDraft>) => {
      state.profileInfo = action.payload;
    },
    /** After `complete_onboarding` succeeds. */
    reset: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(authActions.signedOut, () => initialState)
      .addMatcher(
        (action) =>
          authActions.sessionChanged.match(action) && action.payload === null,
        () => initialState,
      );
  },
  selectors: {
    selectOnboardingDraft: (state) => state,
    selectGender: (state) => state.gender,
    selectBirthDate: (state) => state.birthDate,
    selectProfileInfo: (state) => state.profileInfo,
  },
});

export type OnboardingRootState = {
  [onboardingSlice.reducerPath]: OnboardingState;
};

export const onboardingReducer = onboardingSlice.reducer;
export const onboardingActions = onboardingSlice.actions;
export const {
  selectOnboardingDraft,
  selectGender,
  selectBirthDate,
  selectProfileInfo,
} = onboardingSlice.selectors;

/**
 * Validates the draft read back from MMKV, so answers survive an app restart.
 * `null` (unknown shape) drops it and onboarding starts empty.
 */
export const parseOnboardingState = (raw: unknown): OnboardingState | null => {
  const result = onboardingDraftSchema.safeParse(raw);
  return result.success ? result.data : null;
};
