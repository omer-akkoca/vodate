import { combineReducers } from "@reduxjs/toolkit";

import { authReducer } from "@src/features/auth";
import { onboardingReducer } from "@src/features/onboarding";

export const rootReducer = combineReducers({
  auth: authReducer,
  onboarding: onboardingReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
