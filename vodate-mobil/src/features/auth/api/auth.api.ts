import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";

import { env } from "@src/core/config/env";
import { supabase } from "@src/core/supabase/client";

import { AccountDeletedError, AuthCancelledError } from "../lib/errors";
import { parseOAuthCallback } from "../lib/parseOAuthCallback";
import type { PasswordCredentials } from "../types";

const OAUTH_CALLBACK_PATH = "auth/callback";

export const signInWithPassword = async ({
  email,
  password,
}: PasswordCredentials): Promise<Session> => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data.session;
};

/**
 * Creates an e-mail/password account. Returns `null` when the project requires
 * e-mail confirmation: the user exists but has no session until they confirm.
 */
export const signUpWithPassword = async ({
  email,
  password,
}: PasswordCredentials): Promise<Session | null> => {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data.session;
};

let isGoogleConfigured = false;

const configureGoogle = () => {
  if (isGoogleConfigured) return;
  GoogleSignin.configure({
    webClientId: env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  });
  isGoogleConfigured = true;
};

export const signInWithGoogle = async (): Promise<Session> => {
  configureGoogle();
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

  let idToken: string | null;
  try {
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) throw new AuthCancelledError();
    idToken = response.data.idToken;
  } catch (error) {
    if (
      isErrorWithCode(error) &&
      error.code === statusCodes.SIGN_IN_CANCELLED
    ) {
      throw new AuthCancelledError();
    }
    throw error;
  }
  if (!idToken) throw new Error("Google sign-in returned no idToken");

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: idToken,
  });
  if (error) throw error;
  return data.session;
};

export const isAppleSignInAvailable = async (): Promise<boolean> =>
  Platform.OS === "ios" && AppleAuthentication.isAvailableAsync();

const isAppleCancel = (error: unknown): boolean =>
  error instanceof Error &&
  "code" in error &&
  error.code === "ERR_REQUEST_CANCELED";

export const signInWithApple = async (): Promise<Session> => {
  let identityToken: string | null;
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
    identityToken = credential.identityToken;
  } catch (error) {
    if (isAppleCancel(error)) throw new AuthCancelledError();
    throw error;
  }
  if (!identityToken)
    throw new Error("Apple sign-in returned no identityToken");

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "apple",
    token: identityToken,
  });
  if (error) throw error;
  return data.session;
};

/** X (Twitter) OAuth with PKCE through the system auth browser. */
export const signInWithX = async (): Promise<Session> => {
  const redirectTo = Linking.createURL(OAUTH_CALLBACK_PATH);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "twitter",
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== "success") throw new AuthCancelledError();

  const callback = parseOAuthCallback(result.url);
  if (callback.type === "error") {
    if (callback.errorCode === "user_banned") throw new AccountDeletedError();
    throw new Error(callback.error);
  }
  if (callback.type === "invalid") {
    throw new Error("OAuth callback did not contain a code");
  }

  const { data: exchanged, error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(callback.code);
  if (exchangeError) throw exchangeError;
  return exchanged.session;
};

/**
 * Signs this device out. `local` scope removes the stored session before the
 * network call, so it works offline too; a thrown error only means the server
 * could not revoke the refresh token. Google is signed out as well so the next
 * Google sign-in asks for an account again.
 */
export const signOut = async (): Promise<void> => {
  const [{ error }] = await Promise.all([
    supabase.auth.signOut({ scope: "local" }),
    GoogleSignin.signOut().catch(() => undefined),
  ]);
  if (error) throw error;
};

/** Emits INITIAL_SESSION right away, then every change. Returns unsubscribe. */
export const onAuthStateChange = (
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): (() => void) => {
  const { data } = supabase.auth.onAuthStateChange(callback);
  return () => data.subscription.unsubscribe();
};
