import { z } from "zod";

import type { OnboardingState } from "../store/onboarding.slice";

/**
 * Shape of the onboarding draft stored in MMKV. Only the structure is checked;
 * business rules (age, username) run again when the user taps "İleri".
 */
export const onboardingDraftSchema = z.object({
  gender: z.enum(["female", "male", "other"]).nullable(),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  profileInfo: z
    .object({
      avatarUri: z.string(),
      displayName: z.string(),
      username: z.string(),
    })
    .nullable(),
  provinceId: z.number().int().nullable(),
  districtId: z.number().int().nullable(),
}) satisfies z.ZodType<OnboardingState>;
