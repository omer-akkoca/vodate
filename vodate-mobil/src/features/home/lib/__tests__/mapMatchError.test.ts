import { mapMatchError } from "../mapMatchError";

describe("mapMatchError", () => {
  it.each([
    ["match_thresholds_empty", "home.matches.errors.thresholdsEmpty"],
    ["match_genders_empty", "home.matches.errors.gendersEmpty"],
    ["match_age_range_invalid", "home.matches.errors.ageRangeInvalid"],
    ["match_threshold_invalid", "home.matches.errors.thresholdInvalid"],
    ["onboarding_required", "home.matches.errors.onboardingRequired"],
    ["not_authenticated", "home.matches.errors.notAuthenticated"],
    ["matching_disabled", "home.matches.errors.matchingDisabled"],
  ])("maps %s to %s", (message, key) => {
    expect(mapMatchError({ message, code: "P0001" })).toBe(key);
  });

  it("falls back to the generic error", () => {
    expect(mapMatchError({ message: "something else" })).toBe(
      "common.errors.generic",
    );
    expect(mapMatchError(new Error("network"))).toBe("common.errors.generic");
    expect(mapMatchError(null)).toBe("common.errors.generic");
    expect(mapMatchError({ message: "toString" })).toBe(
      "common.errors.generic",
    );
  });
});
