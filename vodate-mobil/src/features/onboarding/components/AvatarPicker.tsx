import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

interface AvatarPickerProps {
  uri: string;
  onPress: () => void;
  label: string;
  error?: string;
  disabled?: boolean;
}

/** Round avatar slot: the chosen photo, or a placeholder icon to tap. */
export const AvatarPicker = ({
  uri,
  onPress,
  label,
  error,
  disabled = false,
}: AvatarPickerProps) => {
  const { colors } = useColorScheme();

  return (
    <View className="items-center gap-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        onPress={onPress}
        className="active:opacity-80"
      >
        <View
          className={cn(
            "size-28 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-surface",
            error && "border-danger",
          )}
        >
          {uri ? (
            <Image
              source={{ uri }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
              transition={150}
            />
          ) : (
            <SymbolView
              name={{ ios: "person.fill", android: "person" }}
              size={48}
              tintColor={colors["foreground-tertiary"]}
            />
          )}
        </View>
        <View className="absolute bottom-0 right-0 size-9 items-center justify-center rounded-full border-2 border-background bg-primary">
          <SymbolView
            name={{ ios: "camera.fill", android: "photo_camera" }}
            size={16}
            tintColor={colors["primary-foreground"]}
          />
        </View>
      </Pressable>
      <Text variant="label" tone="primary">
        {label}
      </Text>
      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
};
