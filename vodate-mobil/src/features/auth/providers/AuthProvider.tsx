import { useEffect, type PropsWithChildren } from "react";

import { onAuthStateChange } from "../api/auth.api";
import { useAuthDispatch } from "../hooks/useAuthStore";
import { toStoredSession } from "../lib/toStoredSession";
import { authActions } from "../store/auth.slice";

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const dispatch = useAuthDispatch();

  useEffect(
    () =>
      onAuthStateChange((_event, session) => {
        dispatch(authActions.sessionChanged(toStoredSession(session)));
      }),
    [dispatch],
  );

  return children;
};
