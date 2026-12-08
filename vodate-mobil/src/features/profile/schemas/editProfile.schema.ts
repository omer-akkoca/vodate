import { z } from "zod";

import { normalizePhone } from "../lib/normalizePhone";

export const editProfileValidationKeys = [
  "profile.edit.errors.displayNameLength",
  "profile.edit.errors.phoneInvalid",
] as const;

export type EditProfileValidationKey =
  (typeof editProfileValidationKeys)[number];

export const isEditProfileValidationKey = (
  value: unknown,
): value is EditProfileValidationKey =>
  editProfileValidationKeys.some((key) => key === value);

/** Same bounds as the `profiles_display_name_check` constraint. */
export const DISPLAY_NAME_MIN = 2;
export const DISPLAY_NAME_MAX = 50;

export const editProfileSchema = z.object({
  avatarUri: z.string(),
  displayName: z
    .string()
    .trim()
    .min(DISPLAY_NAME_MIN, { error: "profile.edit.errors.displayNameLength" })
    .max(DISPLAY_NAME_MAX, { error: "profile.edit.errors.displayNameLength" }),
  /** Shown read-only; never sent. */
  username: z.string(),
  /** E.164 after parsing; "" when the user left it blank. */
  phone: z.string().transform((value, ctx) => {
    const phone = normalizePhone(value);
    if (phone === null) {
      ctx.addIssue({
        code: "custom",
        message: "profile.edit.errors.phoneInvalid",
      });
      return z.NEVER;
    }
    return phone;
  }),
  provinceId: z.number().int().nullable(),
});

export type EditProfileFormInput = z.input<typeof editProfileSchema>;
export type EditProfileFormOutput = z.output<typeof editProfileSchema>;
