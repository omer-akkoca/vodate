import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@src/shared/ui";

interface WelcomeHeaderProps {
  title: string;
}

export const WelcomeHeader: React.FC<WelcomeHeaderProps> = ({ title }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="z-10 rounded-b-3xl bg-background px-6 pb-7 shadow-sm"
      style={{ paddingTop: insets.top + 28 }}
    >
      <Text variant="title" numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
};
