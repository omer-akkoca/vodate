import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import {
  Controller,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";
import { Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { pickSquareImage } from "@src/shared/lib/pickSquareImage";

const DEFAULT_SIZE = 112;
const ICON_RATIO = 0.43;

interface BaseAvatarProps {
  size?: number;
}

interface ReadOnlyAvatarProps extends BaseAvatarProps {
  uri: string | null;
  accessibilityLabel: string;
  control?: never;
  name?: never;
}

interface EditableAvatarProps<
  TValues extends FieldValues,
> extends BaseAvatarProps {
  control: Control<TValues>;
  name: FieldPathByValue<TValues, string>;
  addLabel: string;
  changeLabel: string;
  disabled?: boolean;
  uri?: never;
}

export type AvatarProps<TValues extends FieldValues> =
  ReadOnlyAvatarProps | EditableAvatarProps<TValues>;

export function Avatar<TValues extends FieldValues>(
  props: AvatarProps<TValues>,
) {
  const size = props.size ?? DEFAULT_SIZE;

  if (!props.control) {
    return (
      <View accessible accessibilityLabel={props.accessibilityLabel}>
        <AvatarCircle uri={props.uri} size={size} />
      </View>
    );
  }

  return <EditableAvatar {...props} size={size} />;
}

function EditableAvatar<TValues extends FieldValues>({
  control,
  name,
  addLabel,
  changeLabel,
  disabled = false,
  size,
}: EditableAvatarProps<TValues> & { size: number }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const uri = typeof field.value === "string" ? field.value : "";
        const label = uri ? changeLabel : addLabel;
        const pick = async () => {
          const picked = await pickSquareImage();
          if (picked) field.onChange(picked);
        };
        // A picked photo is a file in the OS cache, which can be purged
        // between launches (e.g. a draft restored from storage). Clear it so
        // the user picks again instead of failing later on upload. Remote
        // URLs are kept: their load errors may be temporary.
        const handleLoadError = () => {
          if (uri.startsWith("file:")) field.onChange("");
        };

        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            disabled={disabled}
            onPress={pick}
            className="self-center active:opacity-80"
          >
            <AvatarCircle
              uri={uri || null}
              size={size}
              editable
              onLoadError={handleLoadError}
            />
          </Pressable>
        );
      }}
    />
  );
}

interface AvatarCircleProps {
  uri: string | null;
  size: number;
  editable?: boolean;
  onLoadError?: () => void;
}

function AvatarCircle({
  uri,
  size,
  editable = false,
  onLoadError,
}: AvatarCircleProps) {
  const { colors } = useColorScheme();

  return (
    <View style={{ width: size, height: size }}>
      <View
        className={cn(
          "items-center justify-center overflow-hidden bg-surface",
          editable ? "border-2 border-border" : !uri && "border border-border",
        )}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      >
        {uri ? (
          <Image
            source={{ uri }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={150}
            onError={onLoadError}
          />
        ) : (
          <SymbolView
            name={{ ios: "person.fill", android: "person" }}
            size={Math.round(size * ICON_RATIO)}
            tintColor={colors["foreground-tertiary"]}
          />
        )}
      </View>
      {editable ? (
        <View className="absolute bottom-0 right-0 size-9 items-center justify-center rounded-full border-2 border-background bg-primary">
          <SymbolView
            name={{ ios: "camera.fill", android: "photo_camera" }}
            size={16}
            tintColor={colors["primary-foreground"]}
          />
        </View>
      ) : null}
    </View>
  );
}
