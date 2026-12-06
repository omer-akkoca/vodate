import { z } from "zod";

/** Error messages are i18n keys; translate them with `t()` when rendering. */
export const profileInfoValidationKeys = [
  "onboarding.profileInfo.errors.avatarRequired",
  "onboarding.profileInfo.errors.displayNameLength",
  "onboarding.profileInfo.errors.usernameInvalid",
  "onboarding.profileInfo.errors.usernameTaken",
] as const;

export type ProfileInfoValidationKey =
  (typeof profileInfoValidationKeys)[number];

export const isProfileInfoValidationKey = (
  value: unknown,
): value is ProfileInfoValidationKey =>
  profileInfoValidationKeys.some((key) => key === value);

/** Same rules as the database (`profiles` constraints, `check_username`). */
export const DISPLAY_NAME_MIN = 2;
export const DISPLAY_NAME_MAX = 50;
export const USERNAME_PATTERN = /^[a-z0-9_.]{3,20}$/;

/** Usernames are stored trimmed and lowercased. */
export const normalizeUsername = (value: string) => value.trim().toLowerCase();

export const profileInfoSchema = z.object({
  avatarUri: z
    .string()
    .min(1, { error: "onboarding.profileInfo.errors.avatarRequired" }),
  displayName: z
    .string()
    .trim()
    .min(DISPLAY_NAME_MIN, {
      error: "onboarding.profileInfo.errors.displayNameLength",
    })
    .max(DISPLAY_NAME_MAX, {
      error: "onboarding.profileInfo.errors.displayNameLength",
    }),
  username: z
    .string()
    .transform(normalizeUsername)
    .pipe(
      z.string().regex(USERNAME_PATTERN, {
        error: "onboarding.profileInfo.errors.usernameInvalid",
      }),
    ),
});

export type ProfileInfoFormInput = z.input<typeof profileInfoSchema>;
export type ProfileInfoFormOutput = z.output<typeof profileInfoSchema>;
