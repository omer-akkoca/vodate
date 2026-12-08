import type { Profile, ProfileDetails } from "../types";

const clean = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

export const getProfileDetails = (profile: Profile | null): ProfileDetails => ({
  avatarUrl: clean(profile?.avatar_url),
  displayName: clean(profile?.display_name),
  username: clean(profile?.username),
});
