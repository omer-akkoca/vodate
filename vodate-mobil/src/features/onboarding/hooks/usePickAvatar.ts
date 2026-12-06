import * as ImagePicker from "expo-image-picker";

import { logger } from "@src/core/monitoring/logger";

/**
 * Opens the system photo picker with a square crop. Returns the local URI, or
 * null if the user cancels. The system picker needs no permission prompt.
 */
export const usePickAvatar = () => async (): Promise<string | null> => {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled) return null;
    return result.assets[0]?.uri ?? null;
  } catch (error) {
    logger.error("onboarding.pickAvatar failed", error);
    return null;
  }
};
