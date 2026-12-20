import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";

import { AppProviders } from "@src/core/providers/AppProviders";
import { useColorScheme } from "@src/core/theme";
import { AuthProvider, useSession } from "@src/features/auth";
import { useMessagesRealtime } from "@src/features/messages";
import {
  useNotificationRouting,
  usePushPermissionPrompt,
  usePushRegistration,
} from "@src/features/notifications";
import {
  useApplyLanguagePreference,
  useApplyThemePreference,
  useOnboardingStatus,
} from "@src/features/profile";
import { isFitContentParam } from "@src/shared/lib/selectSheetFitsContent";
import { StoreProvider } from "@src/store";

// Hidden by RootNavigator once the session and onboarding state are known.
void SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  useApplyThemePreference();
  useApplyLanguagePreference();
  useMessagesRealtime();
  usePushRegistration();
  const { isLoading: isSessionLoading, isAuthenticated } = useSession();
  const { isLoading: isOnboardingLoading, needsOnboarding } =
    useOnboardingStatus();
  const { scheme, colors } = useColorScheme();

  const isLoading = isSessionLoading || isOnboardingLoading;
  // Signed in and the profile is known; until then the login screen stays.
  const isReady = isAuthenticated && !isOnboardingLoading;

  // Keep the splash only for the first load; after that the navigator stays
  // mounted so a sign-in doesn't tear it down while the profile loads.
  const [hasBooted, setHasBooted] = useState(false);
  if (!hasBooted && !isLoading) setHasBooted(true);

  const isInApp = hasBooted && isReady && !needsOnboarding;
  useNotificationRouting({ canNavigate: isInApp });
  usePushPermissionPrompt({ enabled: isInApp });

  useEffect(() => {
    if (hasBooted) {
      void SplashScreen.hideAsync();
    }
  }, [hasBooted]);

  if (!hasBooted) return null;

  // Pages pushed from the home cards: native header with a back button only.
  const detailScreenOptions = {
    headerShown: true,
    title: "",
    headerShadowVisible: false,
    headerBackButtonDisplayMode: "minimal",
    headerStyle: { backgroundColor: colors.background },
    headerTintColor: colors.foreground,
  } as const;

  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Protected guard={isReady && !needsOnboarding}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="matches" options={detailScreenOptions} />
          <Stack.Screen
            name="match-filters"
            options={{
              presentation: "formSheet",
              sheetAllowedDetents: [0.9],
              sheetGrabberVisible: true,
              contentStyle: { backgroundColor: colors.surface },
            }}
          />
          <Stack.Screen name="monthly-top" options={detailScreenOptions} />
          {/* No native header: the screen draws its own back button. */}
          <Stack.Screen name="city-top" />
          <Stack.Screen
            name="city-champion"
            options={{
              presentation: "formSheet",
              sheetAllowedDetents: "fitToContents",
              sheetGrabberVisible: true,
              contentStyle: { backgroundColor: colors.surface },
            }}
          />
          <Stack.Screen name="profile/edit" options={detailScreenOptions} />
          <Stack.Screen name="settings" options={detailScreenOptions} />
          <Stack.Screen
            name="notification-settings"
            options={detailScreenOptions}
          />
          <Stack.Screen name="notifications" options={detailScreenOptions} />
          <Stack.Screen
            name="messages/[userId]"
            options={detailScreenOptions}
          />
          <Stack.Screen
            name="conversation-details"
            options={detailScreenOptions}
          />
          <Stack.Screen name="blocked-users" options={detailScreenOptions} />
          <Stack.Screen
            name="report-user"
            options={{
              presentation: "formSheet",
              sheetAllowedDetents: [0.75],
              sheetGrabberVisible: true,
            }}
          />
        </Stack.Protected>
        <Stack.Protected guard={isReady && needsOnboarding}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={!isReady}>
          <Stack.Screen name="auth/login" />
          <Stack.Screen name="auth/sign-up" />
        </Stack.Protected>
        <Stack.Screen name="auth/callback" />
        {/*
          Short lists open at their content height (see useSelectSheetOpener).
          iOS fills the space it adds below such a sheet with the screen
          background, so that matches the sheet's StickyFooter (app-card).
        */}
        <Stack.Screen
          name="select-sheet"
          options={({ route }) => ({
            presentation: "formSheet",
            sheetAllowedDetents: isFitContentParam(route.params)
              ? "fitToContents"
              : [0.75],
            sheetGrabberVisible: true,
            contentStyle: { backgroundColor: colors["app-card"] },
          })}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <AppProviders>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </AppProviders>
    </StoreProvider>
  );
}
