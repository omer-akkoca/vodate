export const onboardingKeys = {
  all: ["onboarding"] as const,
  checkUsername: () => [...onboardingKeys.all, "checkUsername"] as const,
  locate: () => [...onboardingKeys.all, "locate"] as const,
  complete: () => [...onboardingKeys.all, "complete"] as const,
  starterVotes: (userId: string) =>
    [...onboardingKeys.all, "starterVotes", userId] as const,
  castStarterVote: () => [...onboardingKeys.all, "castStarterVote"] as const,
};
