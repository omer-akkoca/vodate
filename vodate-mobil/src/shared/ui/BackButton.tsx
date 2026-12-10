import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const BUTTON_SIZE = 44;
const CHEVRON_SIZE = 22;

const NATIVE_SHADOW = "0 2px 10px rgba(0, 0, 0, 0.12)";

const PRESSED_SCALE = 1.1;

const PRESS_SPRING = { damping: 40, stiffness: 1000 } as const;
const RELEASE_SPRING = { damping: 15, stiffness: 300 } as const;

export interface BackButtonProps {
  accessibilityLabel: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export const BackButton: React.FC<BackButtonProps> = ({
  accessibilityLabel,
  className,
  style,
}) => {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => router.back()}
      onPressIn={() => {
        scale.set(withSpring(PRESSED_SCALE, PRESS_SPRING));
      }}
      onPressOut={() => {
        scale.set(withSpring(1, RELEASE_SPRING));
      }}
      className={className}
      style={style}
    >
      <Animated.View
        style={[
          {
            width: BUTTON_SIZE,
            height: BUTTON_SIZE,
            borderRadius: BUTTON_SIZE / 2,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "white",
            boxShadow: NATIVE_SHADOW,
          },
          animatedStyle,
        ]}
      >
        <SymbolView
          name={{ ios: "chevron.left", android: "chevron_left" }}
          size={CHEVRON_SIZE}
          weight="semibold"
          tintColor="black"
        />
      </Animated.View>
    </Pressable>
  );
};
