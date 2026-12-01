export type SignInProvider = "password" | "google" | "apple" | "x";

export type SocialSignInProvider = Exclude<SignInProvider, "password">;

export interface PasswordCredentials {
  email: string;
  password: string;
}
