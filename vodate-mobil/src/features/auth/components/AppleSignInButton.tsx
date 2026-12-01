import * as AppleAuthentication from "expo-apple-authentication";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

interface AppleSignInButtonProps {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

/**
 * Native Apple button (required by Apple's guidelines; its label is localized
 * by the system). Render only when Apple sign-in is available (iOS).
 */
export const AppleSignInButton = ({
  onPress,
  loading = false,
  disabled = false,
}: AppleSignInButtonProps) => {
  const { scheme, colors } = useColorScheme();
  const isDisabled = disabled || loading;

  return (
    <View
      pointerEvents={isDisabled ? "none" : "auto"}
      className={cn("w-full", isDisabled && "opacity-50")}
    >
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={
          scheme === "dark"
            ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
            : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
        }
        cornerRadius={12}
        style={styles.button}
        onPress={onPress}
      />
      {loading ? (
        <View style={StyleSheet.absoluteFill} className="items-center justify-center">
          <ActivityIndicator color={colors.background} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  button: { width: "100%", height: 48 },
});
