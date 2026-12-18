import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { IconButton, Text, TextField } from "@src/shared/ui";

import { useMessageComposer } from "../hooks/useMessageComposer";
import { MESSAGE_MAX } from "../schemas/messages.schema";

interface MessageComposerProps {
  userId: string;
  onSend: () => void;
}

export const MessageComposer = ({ userId, onSend }: MessageComposerProps) => {
  const { t } = useTranslation();
  const { control, canSend, errorKey, submit } = useMessageComposer(
    userId,
    onSend,
  );

  return (
    <View className="gap-2">
      {errorKey ? (
        <Text accessibilityRole="alert" variant="caption" tone="danger">
          {t(errorKey)}
        </Text>
      ) : null}
      <View className="flex-row items-end gap-3">
        <TextField
          control={control}
          name="body"
          label={t("messages.composer.label")}
          hideLabel
          variant="pill"
          placeholder={t("messages.composer.placeholder")}
          multiline
          maxLength={MESSAGE_MAX}
          // Never locked: that would close the keyboard on every send.
          editable
          className="flex-1"
          testID="message-input"
        />
        <IconButton
          icon={{ ios: "paperplane.fill", android: "send" }}
          accessibilityLabel={t("messages.composer.send")}
          disabled={!canSend}
          onPress={submit}
          testID="message-send"
        />
      </View>
    </View>
  );
};
