import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { Controller, type Control } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

import { usePickAvatar } from "../hooks/usePickAvatar";
import type {
  ProfileInfoFormInput,
  ProfileInfoFormOutput,
} from "../schemas/profileInfo.schema";

interface AvatarPickerProps {
  control: Control<ProfileInfoFormInput, unknown, ProfileInfoFormOutput>;
  formatError?: (message: string) => string | undefined;
  disabled?: boolean;
}

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  control,
  formatError,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const pickAvatar = usePickAvatar();

  return (
    <Controller
      control={control}
      name="avatarUri"
      render={({ field, fieldState }) => {
        const uri = field.value;
        const label = t(
          uri
            ? "onboarding.profileInfo.avatarChange"
            : "onboarding.profileInfo.avatarAdd",
        );
        const message = fieldState.error?.message;
        const error = message
          ? formatError
            ? formatError(message)
            : message
          : undefined;

        return (
          <View className="items-center gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={label}
              disabled={disabled}
              onPress={async () => {
                const picked = await pickAvatar();
                if (picked) field.onChange(picked);
              }}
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
          </View>
        );
      }}
    />
  );
};
