import { useMutation } from "@tanstack/react-query";

import { logger } from "@src/core/monitoring/logger";

import { signOut } from "../api/auth.api";
import { authKeys } from "./queryKeys";

/**
 * Signs out. Cleanup (query cache, Redux) happens in `AuthProvider` on
 * `SIGNED_OUT`, which fires even when the server call fails.
 */
export const useSignOut = () =>
  useMutation({
    mutationKey: authKeys.signOut(),
    mutationFn: signOut,
    onError: (error) => {
      logger.warn("auth.signOut revoke failed", {
        reason: error instanceof Error ? error.name : "unknown",
      });
    },
  });
