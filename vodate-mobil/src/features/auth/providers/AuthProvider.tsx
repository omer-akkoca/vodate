import * as SplashScreen from "expo-splash-screen";
import { useEffect, type PropsWithChildren } from "react";

import { onAuthStateChange } from "../api/auth.api";
import { useAuthDispatch, useAuthSelector } from "../hooks/useAuthStore";
import { toStoredSession } from "../lib/toStoredSession";
import { authActions, selectAuthStatus } from "../store/auth.slice";

/**
 * Keeps the Redux `auth` slice in sync with Supabase. Supabase persists and
 * refreshes the session; this is the only place that writes it to Redux.
 * Hides the splash screen once the initial session is known.
 */
export const AuthProvider = ({ children }: PropsWithChildren) => {
  const dispatch = useAuthDispatch();
  const status = useAuthSelector(selectAuthStatus);

  useEffect(
    () =>
      onAuthStateChange((_event, session) => {
        dispatch(authActions.sessionChanged(toStoredSession(session)));
      }),
    [dispatch],
  );

  useEffect(() => {
    if (status !== "loading") {
      void SplashScreen.hideAsync();
    }
  }, [status]);

  return children;
};
