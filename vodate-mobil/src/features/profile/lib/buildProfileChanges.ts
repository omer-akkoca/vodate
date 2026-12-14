import type { PrivateProfileUpdate, ProfileUpdate } from "../api/profile.api";

export interface EditProfileValues {
  /** https URL of the current avatar, a newly picked local file URI, or "". */
  avatarUri: string;
  displayName: string;
  /** E.164, or null to remove the phone. */
  phone: string | null;
  provinceId: number | null;
}

export interface CurrentProfile {
  avatarUrl: string | null;
}

export interface ProfileChanges {
  /** Local file to upload; its URL then goes to `profiles.avatar_url`. */
  avatarToUpload: string | null;
  profile: ProfileUpdate;
  private: PrivateProfileUpdate;
}

/**
 * Splits the edit form into the `profiles` and `profile_private` updates.
 * The avatar is only touched when a different photo was picked.
 */
export const buildProfileChanges = (
  values: EditProfileValues,
  current: CurrentProfile,
): ProfileChanges => {
  const avatarUri = values.avatarUri.trim();
  const avatarChanged = avatarUri !== "" && avatarUri !== current.avatarUrl;
  const isRemote = avatarUri.startsWith("https://");

  return {
    avatarToUpload: avatarChanged && !isRemote ? avatarUri : null,
    profile: {
      display_name: values.displayName,
      ...(avatarChanged && isRemote ? { avatar_url: avatarUri } : {}),
    },
    private: {
      phone: values.phone,
      province_id: values.provinceId,
    },
  };
};
