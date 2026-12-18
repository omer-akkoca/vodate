import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { IconButton, Text, TextField } from "@src/shared/ui";

import { useMessageComposer } from "../hooks/useMessageComposer";
import { MESSAGE_MAX } from "../schemas/messages.schema";

interface MessageComposerProps {
  userId: string;
  /** Shown above the box, e.g. that the first message is a request. */
  hint?: string;
  onSend: () => void;
}

export const MessageComposer = ({
  userId,
  hint,
  onSend,
}: MessageComposerProps) => {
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
      ) : hint ? (
        <Text variant="caption" tone="secondary">
          {hint}
        </Text>
      ) : null}
      <View className="flex-row items-end gap-3">
        <TextField
          control={control}
          name="body"
          label={t("messages.composer.label")}
          hideLabel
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
          className="mb-1.5"
          testID="message-send"
        />
      </View>
    </View>
  );
};
