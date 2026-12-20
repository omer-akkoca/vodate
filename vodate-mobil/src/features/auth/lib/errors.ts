/** Thrown by `api/` when the user dismisses a sign-in flow. Not shown as an error. */
export class AuthCancelledError extends Error {
  constructor() {
    super("Sign-in cancelled by user");
    this.name = "AuthCancelledError";
  }
}

/**
 * Thrown by `api/` when an OAuth redirect says the user is banned, which is
 * how a deleted account is locked out.
 */
export class AccountDeletedError extends Error {
  constructor() {
    super("Account is deleted");
    this.name = "AccountDeletedError";
  }
}
