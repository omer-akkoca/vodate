import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { authActions } from "@src/features/auth";

import { onboardingDraftSchema } from "../schemas/onboardingDraft.schema";
import type { Gender, ProfileInfoDraft } from "../types";

export interface OnboardingState {
  gender: Gender | null;
  birthDate: string | null;
  profileInfo: ProfileInfoDraft | null;
  provinceId: number | null;
  districtId: number | null;
}

const initialState: OnboardingState = {
  gender: null,
  birthDate: null,
  profileInfo: null,
  provinceId: null,
  districtId: null,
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
    /** A different province invalidates the chosen district. */
    provinceSelected: (state, action: PayloadAction<number>) => {
      if (state.provinceId !== action.payload) state.districtId = null;
      state.provinceId = action.payload;
    },
    districtSelected: (state, action: PayloadAction<number>) => {
      state.districtId = action.payload;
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
    selectProvinceId: (state) => state.provinceId,
    selectDistrictId: (state) => state.districtId,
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
  selectProvinceId,
  selectDistrictId,
} = onboardingSlice.selectors;

/**
 * Validates the draft read back from MMKV, so answers survive an app restart.
 * `null` (unknown shape) drops it and onboarding starts empty.
 */
export const parseOnboardingState = (raw: unknown): OnboardingState | null => {
  const result = onboardingDraftSchema.safeParse(raw);
  return result.success ? result.data : null;
};
