import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";
import Animated, { SlideInRight, SlideOutLeft } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { TweetCard, useOpenLink } from "@src/features/explore";
import { formatNumber } from "@src/shared/lib/format";
import { Button, Text } from "@src/shared/ui";

import { OnboardingStep } from "../components/OnboardingStep";
import { SideVoteButton } from "../components/SideVoteButton";
import { useStarterVotes } from "../hooks/useStarterVotes";

export const StarterVotesScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const openLink = useOpenLink();
  const step = useStarterVotes();
  const { event, progress } = step;

  const progressText = progress
    ? t("onboarding.starterVotes.progress", {
        current: formatNumber(progress.current),
        total: formatNumber(progress.total),
      })
    : null;

  const header = (
    <Stack.Screen
      options={{
        title: t("onboarding.starterVotes.title"),
        headerRight: () =>
          progressText && progress && !step.isDone ? (
            <Text
              variant="label"
              tone="secondary"
              accessibilityLabel={t("onboarding.starterVotes.progressLabel", {
                current: progress.current,
                total: progress.total,
              })}
            >
              {progressText}
            </Text>
          ) : null,
      }}
    />
  );

  if (step.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        {header}
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (step.isError || step.isDone || !event) {
    return (
      <OnboardingStep
        title={t("onboarding.starterVotes.title")}
        onNext={step.isError ? undefined : step.goNext}
        footer={
          step.isError ? (
            <Button
              label={t("onboarding.starterVotes.retry")}
              onPress={step.retry}
            />
          ) : undefined
        }
      >
        {header}
        <View className="gap-4">
          <Text variant="title" align="center">
            {t(
              step.isError
                ? "onboarding.starterVotes.loadFailed"
                : "onboarding.starterVotes.doneTitle",
            )}
          </Text>
          {step.isError ? null : (
            <Text tone="secondary" align="center">
              {t("onboarding.starterVotes.doneDescription")}
            </Text>
          )}
        </View>
      </OnboardingStep>
    );
  }

  const isVoting = step.votingSideId !== null;

  return (
    <View className="flex-1 bg-background">
      {header}
      <View className="flex-1 px-4 pt-2">
        <View className="flex-1 overflow-hidden">
          <Animated.View
            key={event.id}
            entering={SlideInRight}
            exiting={SlideOutLeft}
            className="absolute inset-0 gap-3"
          >
            {event.title ? (
              <Text variant="heading" accessibilityRole="header">
                {event.title}
              </Text>
            ) : null}
            <TweetCard tweet={event.tweet} onOpenLink={openLink} fill />
          </Animated.View>
        </View>
      </View>

      <View className="gap-2 p-4" style={{ paddingBottom: insets.bottom + 16 }}>
        {step.hasVoteError ? (
          <Text
            accessibilityRole="alert"
            variant="caption"
            tone="danger"
            align="center"
          >
            {t("onboarding.starterVotes.voteFailed")}
          </Text>
        ) : null}
        <View className="flex-row gap-3">
          {event.sides.map((side) => (
            <SideVoteButton
              key={side.id}
              name={side.name}
              accessibilityLabel={t("onboarding.starterVotes.voteFor", {
                side: side.name,
              })}
              loading={step.votingSideId === side.id}
              disabled={isVoting}
              onPress={() => step.vote(side.id)}
            />
          ))}
        </View>
      </View>
    </View>
  );
};
