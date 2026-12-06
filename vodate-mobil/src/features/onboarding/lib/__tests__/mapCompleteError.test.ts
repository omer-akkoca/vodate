import { mapCompleteError } from "../mapCompleteError";

describe("mapCompleteError", () => {
  it("maps a duplicate username", () => {
    expect(
      mapCompleteError({
        code: "23505",
        message:
          'duplicate key value violates unique constraint "profiles_username_key"',
      }),
    ).toBe("onboarding.location.errors.usernameTaken");
  });

  it("maps the age check", () => {
    expect(mapCompleteError({ code: "22023", message: "underage" })).toBe(
      "onboarding.location.errors.underage",
    );
  });

  it("falls back to a generic error", () => {
    expect(mapCompleteError(new Error("Network request failed"))).toBe(
      "onboarding.location.errors.completeFailed",
    );
    expect(mapCompleteError(null)).toBe(
      "onboarding.location.errors.completeFailed",
    );
  });
});
