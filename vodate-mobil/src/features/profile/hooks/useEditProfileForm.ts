import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useCallback } from "react";
import { useForm, useWatch } from "react-hook-form";

import type { CurrentProfile } from "../lib/buildProfileChanges";
import {
  editProfileSchema,
  type EditProfileFormInput,
  type EditProfileFormOutput,
} from "../schemas/editProfile.schema";
import { useProvinces } from "./useLocationOptions";
import { useUpdateProfile } from "./useUpdateProfile";

export interface EditProfileInitialValues extends CurrentProfile {
  displayName: string;
  username: string;
  phone: string;
}

export const useEditProfileForm = (initial: EditProfileInitialValues) => {
  const update = useUpdateProfile(initial);
  const provinces = useProvinces();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isDirty },
  } = useForm<EditProfileFormInput, unknown, EditProfileFormOutput>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      avatarUri: initial.avatarUrl ?? "",
      displayName: initial.displayName,
      username: initial.username,
      phone: initial.phone,
      provinceId: initial.provinceId,
    },
  });

  const provinceId = useWatch({ control, name: "provinceId" });

  // Stable, so the select sheet's request isn't rewritten on every render.
  const selectProvince = useCallback(
    (id: number) => setValue("provinceId", id, { shouldDirty: true }),
    [setValue],
  );

  const save = handleSubmit(({ avatarUri, displayName, phone, provinceId }) =>
    update
      .mutateAsync(
        { avatarUri, displayName, phone: phone || null, provinceId },
        { onSuccess: () => router.back() },
      )
      .catch(() => {
        // Shown through `update.isError`.
      }),
  );

  return {
    control,
    provinceId,
    provinces: provinces.data ?? [],
    isProvincesLoading: provinces.isPending,
    selectProvince,
    save: () => {
      update.reset();
      void save();
    },
    canSave: isDirty && !update.isPending,
    isSaving: update.isPending,
    hasSaveError: update.isError,
  };
};
