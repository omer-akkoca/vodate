import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton } from "@src/shared/ui";

/** Back button pinned to the top left, for pages without a native header. */
export const FloatingBackButton = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <BackButton
      accessibilityLabel={t("common.actions.back")}
      className="absolute"
      style={{ top: insets.top, left: 16 }}
    />
  );
};
