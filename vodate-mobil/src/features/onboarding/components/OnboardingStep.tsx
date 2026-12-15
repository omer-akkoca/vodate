import { router, Stack, type Href } from "expo-router";
import type { PropsWithChildren, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppCard, Button } from "@src/shared/ui";

const IOS_HEADER_HEIGHT = 44;

interface OnboardingStepProps extends PropsWithChildren {
  title?: string;
  nextHref?: Href;
  onNext?: () => void;
  nextDisabled?: boolean;
  nextLoading?: boolean;
  footer?: ReactNode;
}

export const OnboardingStep: React.FC<OnboardingStepProps> = ({
  title,
  children,
  nextHref,
  onNext,
  nextDisabled = false,
  nextLoading = false,
  footer,
}) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const handleNext = () => {
    onNext?.();
    if (nextHref) router.push(nextHref);
  };

  const footerContent =
    footer ??
    (nextHref || onNext ? (
      <Button
        label={t("onboarding.next")}
        onPress={handleNext}
        disabled={nextDisabled}
        loading={nextLoading}
      />
    ) : null);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={insets.top + IOS_HEADER_HEIGHT}
    >
      <Stack.Screen options={{ title: title ?? "" }} />
      <View
        className="flex-1 px-6"
        style={{ paddingBottom: footerContent ? 0 : insets.bottom + 16 }}
      >
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow items-center justify-center py-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </View>
      {footerContent ? (
        <AppCard
          className="rounded-none border-t border-border shadow-sm"
          style={{ paddingBottom: insets.bottom + 16 }}
        >
          {footerContent}
        </AppCard>
      ) : null}
    </KeyboardAvoidingView>
  );
};
