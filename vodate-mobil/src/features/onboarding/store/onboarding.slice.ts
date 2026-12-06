import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { authActions } from "@src/features/auth";

import type { Gender, LocationDraft, ProfileInfoDraft } from "../types";

export interface OnboardingState {
  gender: Gender | null;
  /** `YYYY-MM-DD`, the format `complete_onboarding` expects. */
  birthDate: string | null;
  profileInfo: ProfileInfoDraft | null;
  location: LocationDraft | null;
}

const initialState: OnboardingState = {
  gender: null,
  birthDate: null,
  profileInfo: null,
  location: null,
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
    locationSaved: (state, action: PayloadAction<LocationDraft>) => {
      state.location = action.payload;
    },
    /** After `complete_onboarding` succeeds. */
    reset: () => initialState,
  },
  extraReducers: (builder) => {
    // The draft belongs to the signed-in user; drop it when the session ends.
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
    selectLocation: (state) => state.location,
  },
});

export const onboardingReducer = onboardingSlice.reducer;
export const onboardingActions = onboardingSlice.actions;
export const {
  selectOnboardingDraft,
  selectGender,
  selectBirthDate,
  selectProfileInfo,
  selectLocation,
} = onboardingSlice.selectors;

/** The part of the root state this feature knows about. */
export type OnboardingRootState = {
  [onboardingSlice.reducerPath]: OnboardingState;
};
