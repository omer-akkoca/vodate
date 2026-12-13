/** MMKV instance ids. */
export const storageIds = {
  app: "vodate.app",
  auth: "vodate.auth",
} as const;

/** Keys written to MMKV. */
export const storageKeys = {
  supabaseSession: "supabase.session",
  matchFilters: "home.matchFilters",
  onboardingDraft: "onboarding.draft",
} as const;
