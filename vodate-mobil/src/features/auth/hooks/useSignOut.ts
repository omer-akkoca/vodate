import { useMutation, useQueryClient } from "@tanstack/react-query";

import { signOut } from "../api/auth.api";
import { authActions } from "../store/auth.slice";
import { authKeys } from "./queryKeys";
import { useAuthDispatch } from "./useAuthStore";

/** Signs out, clears the query cache and resets user-specific Redux state. */
export const useSignOut = () => {
  const queryClient = useQueryClient();
  const dispatch = useAuthDispatch();

  return useMutation({
    mutationKey: authKeys.signOut(),
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
      dispatch(authActions.signedOut());
    },
  });
};
