import { isConnectionError, mapMessageError } from "../mapMessageError";

describe("mapMessageError", () => {
  it.each([
    ["request_pending", "messages.errors.requestPending"],
    ["request_not_accepted", "messages.errors.requestNotAccepted"],
    ["message_not_allowed", "messages.errors.notAllowed"],
    ["not_matched", "messages.errors.notMatched"],
    ["matching_disabled", "messages.errors.matchingDisabled"],
    ["message_invalid", "messages.errors.invalid"],
  ])("maps %s to %s", (message, key) => {
    expect(mapMessageError({ message, code: "42501" })).toBe(key);
  });

  it("falls back to the generic error", () => {
    expect(mapMessageError(new Error("network"))).toBe("common.errors.generic");
    expect(mapMessageError(null)).toBe("common.errors.generic");
  });
});

describe("isConnectionError", () => {
  it("is true only when the database didn't answer", () => {
    expect(
      isConnectionError({ message: "TypeError: Network request failed" }),
    ).toBe(true);
    expect(isConnectionError({ message: "fetch failed", code: "" })).toBe(true);
    expect(isConnectionError({ message: "not_matched", code: "42501" })).toBe(
      false,
    );
    expect(isConnectionError(null)).toBe(false);
  });
});
