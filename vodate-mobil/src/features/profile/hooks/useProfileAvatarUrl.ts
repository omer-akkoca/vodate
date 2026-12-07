import { useProfileDetails } from "./useProfileDetails";

export const useProfileAvatarUrl = (): string | null =>
  useProfileDetails().details.avatarUrl;
