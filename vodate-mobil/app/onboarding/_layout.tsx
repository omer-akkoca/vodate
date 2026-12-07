import { Stack } from "expo-router";
import type { ComponentProps } from "react";

import { useColorScheme } from "@src/core/theme";

type ScreenOptions = NonNullable<
  ComponentProps<typeof Stack.Screen>["options"]
>;

const sheetOptions: ScreenOptions = {
  presentation: "formSheet",
  sheetAllowedDetents: [0.75],
  sheetGrabberVisible: true,
  headerShown: false,
};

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
      <Stack.Screen name="location" />
      <Stack.Screen name="province-picker" options={sheetOptions} />
      <Stack.Screen name="district-picker" options={sheetOptions} />
    </Stack>
  );
}
