import { isAuthApiError } from "@supabase/supabase-js";

import { AccountDeletedError, AuthCancelledError } from "./errors";

export type AuthErrorKey =
  | "auth.errors.invalidCredentials"
  | "auth.errors.emailNotConfirmed"
  | "auth.errors.emailTaken"
  | "auth.errors.weakPassword"
  | "auth.errors.accountDeleted"
  | "common.errors.generic";

/** Sign-in / sign-up error → i18n key. `null` means "nothing to show" (user cancelled). */
export const mapAuthError = (error: unknown): AuthErrorKey | null => {
  if (error instanceof AuthCancelledError) return null;
  if (error instanceof AccountDeletedError) return "auth.errors.accountDeleted";

  if (isAuthApiError(error)) {
    switch (error.code) {
      case "invalid_credentials":
        return "auth.errors.invalidCredentials";
      case "email_not_confirmed":
        return "auth.errors.emailNotConfirmed";
      case "user_already_exists":
      case "email_exists":
        return "auth.errors.emailTaken";
      case "weak_password":
        return "auth.errors.weakPassword";
      // A deleted account is banned so it can't sign in again.
      case "user_banned":
        return "auth.errors.accountDeleted";
    }
  }

  return "common.errors.generic";
};
