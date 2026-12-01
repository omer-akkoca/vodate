import type { SignInProvider } from "../types";

export const authKeys = {
  all: ["auth"] as const,
  signIn: (provider: SignInProvider) =>
    [...authKeys.all, "signIn", provider] as const,
  signOut: () => [...authKeys.all, "signOut"] as const,
};
