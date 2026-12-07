import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";

interface ProfileAvatarProps {
  uri: string | null;
  size: number;
  accessibilityLabel: string;
}

export const ProfileAvatar = ({
  uri,
  size,
  accessibilityLabel,
}: ProfileAvatarProps) => {
  const { colors } = useColorScheme();
  const circle = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={circle}
        contentFit="cover"
        transition={150}
        accessible
        accessibilityLabel={accessibilityLabel}
      />
    );
  }

  return (
    <View
      className="items-center justify-center border border-border bg-surface"
      style={circle}
      accessible
      accessibilityLabel={accessibilityLabel}
    >
      <SymbolView
        name={{ ios: "person.fill", android: "person" }}
        size={size * 0.5}
        tintColor={colors["foreground-tertiary"]}
      />
    </View>
  );
};
