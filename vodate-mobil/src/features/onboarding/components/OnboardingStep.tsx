import { router, Stack, type Href } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@src/shared/ui";

// Native iOS navigation bar height (below the status bar).
const IOS_HEADER_HEIGHT = 44;

interface OnboardingStepProps {
  /** Shown in the native header, next to the back button. */
  title?: string;
  /** Step content, centered on the page. */
  children?: ReactNode;
  /**
   * Next step's route. Omit it when `onNext` navigates by itself (e.g. after
   * a server check); with neither, no "Next" button is shown.
   */
  nextHref?: Href;
  /** Saves this step's answer to the onboarding slice before moving on. */
  onNext?: () => void;
  /** Disables "Next" until the step has a valid answer. */
  nextDisabled?: boolean;
  /** Shows a spinner on "Next" while `onNext` is working. */
  nextLoading?: boolean;
  /** Replaces the default "Next" button (e.g. several actions). */
  footer?: ReactNode;
}

/** Shared layout of an onboarding step: header title, centered content, "Next". */
export const OnboardingStep = ({
  title,
  children,
  nextHref,
  onNext,
  nextDisabled = false,
  nextLoading = false,
  footer,
}: OnboardingStepProps) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const handleNext = () => {
    onNext?.();
    if (nextHref) router.push(nextHref);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      // The screen starts below the header, which the keyboard math ignores.
      keyboardVerticalOffset={insets.top + IOS_HEADER_HEIGHT}
    >
      <Stack.Screen options={{ title: title ?? "" }} />
      <View
        className="flex-1 px-6"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow items-center justify-center py-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
        {footer ??
          (nextHref || onNext ? (
            <Button
              label={t("onboarding.next")}
              onPress={handleNext}
              disabled={nextDisabled}
              loading={nextLoading}
            />
          ) : null)}
      </View>
    </KeyboardAvoidingView>
  );
};
