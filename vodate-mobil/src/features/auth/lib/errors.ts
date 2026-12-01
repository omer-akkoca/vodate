/** Thrown by `api/` when the user dismisses a sign-in flow. Not shown as an error. */
export class AuthCancelledError extends Error {
  constructor() {
    super("Sign-in cancelled by user");
    this.name = "AuthCancelledError";
  }
}
