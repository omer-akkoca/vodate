import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

// "Will" events keep iOS in step with the animation; Android only has "did".
const SHOW = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
const HIDE = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

export const useKeyboardVisible = (): boolean => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener(SHOW, () => setIsVisible(true));
    const hide = Keyboard.addListener(HIDE, () => setIsVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return isVisible;
};
