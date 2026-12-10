import { Pressable, View } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

interface AuthSwitchPromptProps {
  prompt: string;
  actionLabel: string;
  onPress: () => void;
  className?: string;
}

/** "Don't have an account? Sign up" style link between login and sign-up. */
export const AuthSwitchPrompt = ({
  prompt,
  actionLabel,
  onPress,
  className,
}: AuthSwitchPromptProps) => (
  <View className={cn("flex-row items-center justify-center gap-1", className)}>
    <Text variant="caption" tone="secondary">
      {prompt}
    </Text>
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      hitSlop={8}
      className="active:opacity-60"
    >
      <Text variant="label" tone="primary">
        {actionLabel}
      </Text>
    </Pressable>
  </View>
);
