import { Stack } from "expo-router";

import { useColorScheme } from "@src/core/theme";

export default function OnboardingLayout() {
  const { colors } = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerTitleStyle: { fontFamily: "Inter", fontWeight: "600" },
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="gender" />
      <Stack.Screen name="birth-date" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="starter-votes" />
      <Stack.Screen name="location" />
    </Stack>
  );
}
