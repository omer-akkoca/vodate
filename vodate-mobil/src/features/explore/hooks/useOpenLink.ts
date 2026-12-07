import { useCallback } from "react";
import { Linking } from "react-native";

export const useOpenLink = () =>
  useCallback((url: string) => {
    Linking.openURL(url);
  }, []);
