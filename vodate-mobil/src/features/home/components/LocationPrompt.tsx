import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, Text } from "@src/shared/ui";

interface LocationPromptProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  isLoading: boolean;
}

export const LocationPrompt: React.FC<LocationPromptProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  isLoading,
}) => {
  const { colors } = useColorScheme();

  return (
    <View className="w-full items-center gap-4 px-6">
      <View className="size-24 items-center justify-center rounded-full bg-surface">
        <SymbolView
          name={{ ios: "location.fill", android: "location_on" }}
          size={44}
          tintColor={colors.primary}
        />
      </View>
      <Text variant="title" align="center">
        {title}
      </Text>
      <Text tone="secondary" align="center">
        {description}
      </Text>
      <Button
        label={actionLabel}
        onPress={onAction}
        loading={isLoading}
        className="mt-4"
      />
    </View>
  );
};
