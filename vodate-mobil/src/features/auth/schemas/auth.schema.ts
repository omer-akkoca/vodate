import { z } from "zod";

/** Error messages are i18n keys; translate them with `t()` when rendering. */
export const authValidationKeys = [
  "auth.validation.emailInvalid",
  "auth.validation.passwordMin",
  "auth.validation.passwordMismatch",
] as const;

export type AuthValidationKey = (typeof authValidationKeys)[number];

export const isAuthValidationKey = (
  value: unknown,
): value is AuthValidationKey =>
  authValidationKeys.some((key) => key === value);

export const PASSWORD_MIN_LENGTH = 6;

const email = z.email({ error: "auth.validation.emailInvalid" });
const password = z
  .string()
  .min(PASSWORD_MIN_LENGTH, { error: "auth.validation.passwordMin" });

export const signInSchema = z.object({ email, password });

export type SignInForm = z.infer<typeof signInSchema>;

export const signUpSchema = z
  .object({ email, password, passwordConfirm: z.string() })
  .refine((values) => values.password === values.passwordConfirm, {
    error: "auth.validation.passwordMismatch",
    path: ["passwordConfirm"],
  });

export type SignUpForm = z.infer<typeof signUpSchema>;
