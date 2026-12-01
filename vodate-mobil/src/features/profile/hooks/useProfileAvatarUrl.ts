import { useProfileDetails } from "./useProfileDetails";

/** Avatar of the signed-in user, or null when there is none. */
export const useProfileAvatarUrl = (): string | null =>
  useProfileDetails().details.avatarUrl;
