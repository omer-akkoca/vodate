/** i18n keys for `complete_onboarding` failures shown on the last step. */
export type CompleteErrorKey =
  | "onboarding.location.errors.usernameTaken"
  | "onboarding.location.errors.underage"
  | "onboarding.location.errors.completeFailed";

const readString = (error: unknown, field: "code" | "message") => {
  if (typeof error !== "object" || error === null || !(field in error)) {
    return undefined;
  }
  const value: unknown = Reflect.get(error, field);
  return typeof value === "string" ? value : undefined;
};

/**
 * Username taken between step 3 and now (unique violation) or the age check
 * get their own message; everything else is a generic retry message.
 */
export const mapCompleteError = (error: unknown): CompleteErrorKey => {
  const code = readString(error, "code");
  const message = readString(error, "message") ?? "";
  if (code === "23505" && message.includes("username")) {
    return "onboarding.location.errors.usernameTaken";
  }
  if (message.includes("underage")) {
    return "onboarding.location.errors.underage";
  }
  return "onboarding.location.errors.completeFailed";
};
