import { z } from "zod";

/** Error messages are i18n keys; translate them with `t()` when rendering. */
export const signInValidationKeys = [
  "auth.validation.emailInvalid",
  "auth.validation.passwordMin",
] as const;

export type SignInValidationKey = (typeof signInValidationKeys)[number];

export const isSignInValidationKey = (
  value: unknown,
): value is SignInValidationKey =>
  signInValidationKeys.some((key) => key === value);

export const PASSWORD_MIN_LENGTH = 6;

export const signInSchema = z.object({
  email: z.email({ error: "auth.validation.emailInvalid" }),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, { error: "auth.validation.passwordMin" }),
});

export type SignInForm = z.infer<typeof signInSchema>;
