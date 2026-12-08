import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { Avatar, Button, SelectField, Text, TextField } from "@src/shared/ui";

import {
  useEditProfileForm,
  type EditProfileInitialValues,
} from "../hooks/useEditProfileForm";
import {
  DISPLAY_NAME_MAX,
  isEditProfileValidationKey,
} from "../schemas/editProfile.schema";
import { PlacePickerSheet } from "./PlacePickerSheet";

const IOS_HEADER_HEIGHT = 44;

interface EditProfileFormProps {
  initial: EditProfileInitialValues;
}

export const EditProfileForm: React.FC<EditProfileFormProps> = ({
  initial,
}) => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const form = useEditProfileForm(initial);
  const [isCityPickerOpen, setCityPickerOpen] = useState(false);

  const translateError = (message: string) =>
    isEditProfileValidationKey(message) ? t(message) : undefined;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={insets.top + IOS_HEADER_HEIGHT}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-6 px-6 py-6"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Avatar
          control={form.control}
          name="avatarUri"
          addLabel={t("common.avatar.add")}
          changeLabel={t("common.avatar.change")}
          disabled={form.isSaving}
        />

        <TextField
          control={form.control}
          name="displayName"
          label={t("profile.edit.displayNameLabel")}
          placeholder={t("profile.edit.displayNamePlaceholder")}
          formatError={translateError}
          autoComplete="name"
          textContentType="name"
          maxLength={DISPLAY_NAME_MAX}
          returnKeyType="next"
          editable={!form.isSaving}
        />

        <View className="gap-1.5">
          <TextField
            control={form.control}
            name="username"
            label={t("profile.edit.usernameLabel")}
            prefix={
              <SymbolView
                name={{ ios: "at", android: "alternate_email" }}
                size={18}
                tintColor={colors["foreground-secondary"]}
              />
            }
            editable={false}
          />
          <Text variant="caption" tone="secondary">
            {t("profile.edit.usernameHint")}
          </Text>
        </View>

        <TextField
          control={form.control}
          name="phone"
          label={t("profile.edit.phoneLabel")}
          placeholder={t("profile.edit.phonePlaceholder")}
          formatError={translateError}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          maxLength={20}
          returnKeyType="done"
          editable={!form.isSaving}
        />

        <SelectField
          label={t("profile.edit.cityLabel")}
          placeholder={t("profile.edit.cityPlaceholder")}
          value={form.provinceName}
          onPress={() => setCityPickerOpen(true)}
          disabled={form.isSaving}
        />
      </ScrollView>

      <View
        className="gap-2 bg-background p-4 shadow-md"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        {form.hasSaveError ? (
          <Text accessibilityRole="alert" variant="caption" tone="danger">
            {t("profile.edit.errors.saveFailed")}
          </Text>
        ) : null}
        <Button
          label={t("profile.edit.save")}
          onPress={form.save}
          disabled={!form.canSave}
          loading={form.isSaving}
        />
      </View>

      <Modal
        visible={isCityPickerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCityPickerOpen(false)}
      >
        <PlacePickerSheet
          title={t("profile.edit.cityPickerTitle")}
          places={form.provinces}
          isLoading={form.isProvincesLoading}
          initialId={form.provinceId}
          onSave={(id) => {
            form.selectProvince(id);
            setCityPickerOpen(false);
          }}
        />
      </Modal>
    </KeyboardAvoidingView>
  );
};
