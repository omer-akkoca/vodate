export const onboardingKeys = {
  all: ["onboarding"] as const,
  checkUsername: () => [...onboardingKeys.all, "checkUsername"] as const,
  complete: () => [...onboardingKeys.all, "complete"] as const,
  starterVotes: (userId: string) =>
    [...onboardingKeys.all, "starterVotes", userId] as const,
  castStarterVote: () => [...onboardingKeys.all, "castStarterVote"] as const,
};
