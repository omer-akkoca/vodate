import { useMutation } from "@tanstack/react-query";

import { logger } from "@src/core/monitoring/logger";

import { signUpWithPassword } from "../api/auth.api";
import { authKeys } from "./queryKeys";

/*
 * Sign-up mutation. When a session comes back, supabase-js emits SIGNED_IN and
 * `AuthProvider` writes it (single writer). A `null` result means the user
 * must confirm their e-mail first.
 */
export const useSignUpWithPassword = () =>
  useMutation({
    mutationKey: authKeys.signUp(),
    mutationFn: signUpWithPassword,
    onError: (error: unknown) => {
      logger.warn("auth.signUp failed", {
        reason: error instanceof Error ? error.name : "unknown",
      });
    },
  });
