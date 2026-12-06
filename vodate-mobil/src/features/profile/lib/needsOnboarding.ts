import type { Profile } from "../types";

/**
 * Whether the signed-in user still has to complete onboarding.
 * A missing profile row counts as not onboarded.
 */
export const needsOnboarding = (profile: Profile | null): boolean =>
  !profile?.onboarding_completed_at;
