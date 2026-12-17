import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { usePrivateProfile } from "@src/features/profile";

export const useOpenMatches = () => {
  const { t } = useTranslation();
  const { data } = usePrivateProfile();

  return () => {
    if (data?.matching_enabled !== false) {
      router.push("/matches");
      return;
    }

    Alert.alert(
      t("home.matches.disabledAlert.title"),
      t("home.matches.disabledAlert.message"),
      [
        { text: t("home.matches.disabledAlert.close"), style: "cancel" },
        {
          text: t("home.matches.disabledAlert.enable"),
          onPress: () => router.navigate("/profile"),
        },
      ],
    );
  };
};
