import { skipToken, useQuery } from "@tanstack/react-query";

import { useSession } from "@src/features/auth";

import { getProfile } from "../api/profile.api";
import { profileKeys } from "./queryKeys";

/** `profiles` row of the signed-in user. */
export const useProfile = () => {
  const { user } = useSession();
  const userId = user?.id;

  return useQuery({
    queryKey: profileKeys.detail(userId ?? ""),
    queryFn: userId ? () => getProfile(userId) : skipToken,
  });
};
