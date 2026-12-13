import { combineReducers, type UnknownAction } from "@reduxjs/toolkit";

import { authActions, authReducer } from "@src/features/auth";
import { matchFiltersReducer } from "@src/features/home";
import { onboardingReducer } from "@src/features/onboarding";

const appReducer = combineReducers({
  auth: authReducer,
  onboarding: onboardingReducer,
  matchFilters: matchFiltersReducer,
});

export type RootState = ReturnType<typeof appReducer>;

/** On sign-out every slice goes back to its initial state, new ones included. */
export const rootReducer = (
  state: Partial<RootState> | undefined,
  action: UnknownAction,
): RootState =>
  appReducer(authActions.signedOut.match(action) ? undefined : state, action);
