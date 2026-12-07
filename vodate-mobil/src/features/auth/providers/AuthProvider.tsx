import { useQueryClient } from "@tanstack/react-query";
import { useEffect, type PropsWithChildren } from "react";

import { onAuthStateChange } from "../api/auth.api";
import { useAuthDispatch } from "../hooks/useAuthStore";
import { toStoredSession } from "../lib/toStoredSession";
import { authActions } from "../store/auth.slice";

/**
 * Single writer of the auth slice. On `SIGNED_OUT` (sign-out button, rejected
 * refresh token, deleted user) it wipes everything user-specific: in-flight
 * and cached queries, then the whole Redux store via `signedOut`.
 */
export const AuthProvider = ({ children }: PropsWithChildren) => {
  const dispatch = useAuthDispatch();
  const queryClient = useQueryClient();

  useEffect(
    () =>
      onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT") {
          // Cancel first so a late response can't write the old user's data back.
          void queryClient.cancelQueries();
          queryClient.clear();
          dispatch(authActions.signedOut());
          return;
        }
        dispatch(authActions.sessionChanged(toStoredSession(session)));
      }),
    [dispatch, queryClient],
  );

  return children;
};
