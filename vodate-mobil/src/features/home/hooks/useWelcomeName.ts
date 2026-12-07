import { useProfile } from "@src/features/profile";

export const useWelcomeName = (): string | null => {
  const { data: profile } = useProfile();
  return profile?.display_name?.trim() || null;
};
