import { parseOAuthCallback } from "../parseOAuthCallback";

describe("parseOAuthCallback", () => {
  it("reads the PKCE code", () => {
    expect(parseOAuthCallback("vodatemobil://auth/callback?code=abc")).toEqual({
      type: "code",
      code: "abc",
    });
  });

  it("reads the error and its code from the hash", () => {
    expect(
      parseOAuthCallback(
        "vodatemobil://auth/callback#error=access_denied&error_code=user_banned&error_description=User+is+banned",
      ),
    ).toEqual({
      type: "error",
      error: "User is banned",
      errorCode: "user_banned",
    });
  });

  it("leaves the error code empty when missing", () => {
    expect(
      parseOAuthCallback("vodatemobil://auth/callback?error=access_denied"),
    ).toEqual({ type: "error", error: "access_denied", errorCode: null });
  });

  it("is invalid without code or error", () => {
    expect(parseOAuthCallback("vodatemobil://auth/callback")).toEqual({
      type: "invalid",
    });
  });
});
