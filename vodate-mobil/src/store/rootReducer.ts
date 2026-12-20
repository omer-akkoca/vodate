import { combineReducers, type UnknownAction } from "@reduxjs/toolkit";

import { authActions, authReducer } from "@src/features/auth";
import { matchFiltersReducer } from "@src/features/home";
import { onboardingReducer } from "@src/features/onboarding";
import { pushPromptReducer } from "@src/features/notifications";
import { languageReducer, themeReducer } from "@src/features/profile";

const appReducer = combineReducers({
  auth: authReducer,
  onboarding: onboardingReducer,
  matchFilters: matchFiltersReducer,
  theme: themeReducer,
  language: languageReducer,
  pushPrompt: pushPromptReducer,
});

export type RootState = ReturnType<typeof appReducer>;

/**
 * On sign-out every slice goes back to its initial state, new ones included,
 * except device preferences listed here.
 */
export const rootReducer = (
  state: Partial<RootState> | undefined,
  action: UnknownAction,
): RootState =>
  appReducer(
    authActions.signedOut.match(action)
      ? {
          theme: state?.theme,
          language: state?.language,
          pushPrompt: state?.pushPrompt,
        }
      : state,
    action,
  );
