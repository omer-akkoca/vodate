import { useEffect, useState } from "react";

import { isAppleSignInAvailable } from "../api/auth.api";
import { mapAuthError, type AuthErrorKey } from "../lib/mapAuthError";
import type { SocialSignInProvider } from "../types";
import {
  useSignInWithApple,
  useSignInWithGoogle,
  useSignInWithX,
} from "./useSignIn";

/** Social sign-in actions plus shared pending / error state for the button group. */
export const useSocialSignIn = () => {
  const x = useSignInWithX();
  const apple = useSignInWithApple();
  const google = useSignInWithGoogle();
  const [lastProvider, setLastProvider] = useState<SocialSignInProvider | null>(
    null,
  );
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);

  useEffect(() => {
    let active = true;
    isAppleSignInAvailable()
      .then((available) => {
        if (active) setIsAppleAvailable(available);
      })
      .catch(() => {
        if (active) setIsAppleAvailable(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const mutations = { x, apple, google };
  const pendingProvider =
    (Object.keys(mutations) as SocialSignInProvider[]).find(
      (provider) => mutations[provider].isPending,
    ) ?? null;

  const lastError = lastProvider ? mutations[lastProvider].error : null;
  const errorKey: AuthErrorKey | null = lastError
    ? mapAuthError(lastError)
    : null;

  const start = (provider: SocialSignInProvider) => () => {
    setLastProvider(provider);
    mutations[provider].mutate();
  };

  return {
    signInWithX: start("x"),
    signInWithApple: start("apple"),
    signInWithGoogle: start("google"),
    pendingProvider,
    isBusy: pendingProvider !== null,
    isAppleAvailable,
    errorKey,
  };
};
