import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button } from "@src/shared/ui";

interface RequestActionsProps {
  username: string;
  onAccept: () => void;
  onDecline: () => void;
  disabled: boolean;
}

export const RequestActions = ({
  username,
  onAccept,
  onDecline,
  disabled,
}: RequestActionsProps) => {
  const { t } = useTranslation();

  return (
    <View className="flex-row gap-3">
      <Button
        label={t("messages.request.decline")}
        accessibilityLabel={t("messages.request.declineLabel", { username })}
        variant="outlined"
        className="h-11 flex-1"
        disabled={disabled}
        onPress={onDecline}
        testID="message-request-decline"
      />
      <Button
        label={t("messages.request.accept")}
        accessibilityLabel={t("messages.request.acceptLabel", { username })}
        className="h-11 flex-1"
        disabled={disabled}
        onPress={onAccept}
        testID="message-request-accept"
      />
    </View>
  );
};
