export type MatchErrorKey =
  | "home.matches.errors.thresholdsEmpty"
  | "home.matches.errors.gendersEmpty"
  | "home.matches.errors.ageRangeInvalid"
  | "home.matches.errors.thresholdInvalid"
  | "home.matches.errors.onboardingRequired"
  | "home.matches.errors.notAuthenticated"
  | "home.matches.errors.matchingDisabled"
  | "common.errors.generic";

const byCode: ReadonlyMap<string, MatchErrorKey> = new Map([
  ["match_thresholds_empty", "home.matches.errors.thresholdsEmpty"],
  ["match_genders_empty", "home.matches.errors.gendersEmpty"],
  ["match_age_range_invalid", "home.matches.errors.ageRangeInvalid"],
  ["match_threshold_invalid", "home.matches.errors.thresholdInvalid"],
  ["onboarding_required", "home.matches.errors.onboardingRequired"],
  ["not_authenticated", "home.matches.errors.notAuthenticated"],
  ["matching_disabled", "home.matches.errors.matchingDisabled"],
]);

/** `find_matches` error (code in `message`) → i18n key. */
export const mapMatchError = (error: unknown): MatchErrorKey => {
  const message =
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
      ? error.message
      : undefined;

  return (message && byCode.get(message)) || "common.errors.generic";
};
