import { Redirect } from "expo-router";

/**
 * OAuth redirect target (vodatemobil://auth/callback). The auth browser session
 * consumes the URL; if the router also receives it (Android), go back to root
 * and let the auth guards pick the screen.
 */
export default function AuthCallback() {
  return <Redirect href="/(tabs)/index" />;
}
