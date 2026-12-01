import { useMutation } from "@tanstack/react-query";

import { logger } from "@src/core/monitoring/logger";

import {
  signInWithApple,
  signInWithGoogle,
  signInWithPassword,
  signInWithX,
} from "../api/auth.api";
import { AuthCancelledError } from "../lib/errors";
import type { SignInProvider } from "../types";
import { authKeys } from "./queryKeys";

/*
 * Sign-in mutations. On success they do not touch Redux: supabase-js emits
 * SIGNED_IN and `AuthProvider` writes the session (single writer).
 */

const logFailure = (provider: SignInProvider) => (error: unknown) => {
  if (error instanceof AuthCancelledError) return;
  logger.warn("auth.signIn failed", {
    provider,
    reason: error instanceof Error ? error.name : "unknown",
  });
};

export const useSignInWithPassword = () =>
  useMutation({
    mutationKey: authKeys.signIn("password"),
    mutationFn: signInWithPassword,
    onError: logFailure("password"),
  });

export const useSignInWithGoogle = () =>
  useMutation({
    mutationKey: authKeys.signIn("google"),
    mutationFn: signInWithGoogle,
    onError: logFailure("google"),
  });

export const useSignInWithApple = () =>
  useMutation({
    mutationKey: authKeys.signIn("apple"),
    mutationFn: signInWithApple,
    onError: logFailure("apple"),
  });

export const useSignInWithX = () =>
  useMutation({
    mutationKey: authKeys.signIn("x"),
    mutationFn: signInWithX,
    onError: logFailure("x"),
  });
