import { focusManager } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

/** Treat "app in foreground" as window focus so queries refetch on resume. */
export const bindQueryFocusToAppState = () => {
  if (Platform.OS === "web") return;
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener("change", (state) => {
      handleFocus(state === "active");
    });
    return () => subscription.remove();
  });
};
