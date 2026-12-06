export const onboardingKeys = {
  all: ["onboarding"] as const,
  checkUsername: () => [...onboardingKeys.all, "checkUsername"] as const,
  provinces: () => [...onboardingKeys.all, "provinces"] as const,
  districts: (provinceId: number) =>
    [...onboardingKeys.all, "districts", provinceId] as const,
  locate: () => [...onboardingKeys.all, "locate"] as const,
  complete: () => [...onboardingKeys.all, "complete"] as const,
};
