import type { Profile } from "../../types";
import { needsOnboarding } from "../needsOnboarding";

const profile = (onboarding_completed_at: string | null): Profile => ({
  id: "user-1",
  username: null,
  display_name: null,
  avatar_url: null,
  onboarding_completed_at,
});

describe("needsOnboarding", () => {
  it("is true when there is no profile row", () => {
    expect(needsOnboarding(null)).toBe(true);
  });

  it("is true when onboarding_completed_at is null", () => {
    expect(needsOnboarding(profile(null))).toBe(true);
  });

  it("is false once onboarding_completed_at is set", () => {
    expect(needsOnboarding(profile("2026-12-06T18:00:00Z"))).toBe(false);
  });
});
