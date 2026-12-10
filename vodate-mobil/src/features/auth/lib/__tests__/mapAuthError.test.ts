import { AuthApiError } from "@supabase/supabase-js";

import { AuthCancelledError } from "../errors";
import { mapAuthError } from "../mapAuthError";

const apiError = (code: string) => new AuthApiError("message", 400, code);

describe("mapAuthError", () => {
  it("returns null when the user cancelled", () => {
    expect(mapAuthError(new AuthCancelledError())).toBeNull();
  });

  it.each([
    ["invalid_credentials", "auth.errors.invalidCredentials"],
    ["email_not_confirmed", "auth.errors.emailNotConfirmed"],
    ["user_already_exists", "auth.errors.emailTaken"],
    ["email_exists", "auth.errors.emailTaken"],
    ["weak_password", "auth.errors.weakPassword"],
  ])("maps %s to %s", (code, key) => {
    expect(mapAuthError(apiError(code))).toBe(key);
  });

  it("falls back to the generic error", () => {
    expect(mapAuthError(apiError("unexpected_failure"))).toBe(
      "common.errors.generic",
    );
    expect(mapAuthError(new Error("network"))).toBe("common.errors.generic");
  });
});
