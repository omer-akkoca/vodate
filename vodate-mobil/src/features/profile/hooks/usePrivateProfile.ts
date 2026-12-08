import { skipToken, useQuery } from "@tanstack/react-query";

import { useSession } from "@src/features/auth";

import { getPrivateProfile } from "../api/profile.api";
import { profileKeys } from "./queryKeys";

/** `profile_private` row (phone, province, district) of the signed-in user. */
export const usePrivateProfile = () => {
  const { user } = useSession();
  const userId = user?.id;

  return useQuery({
    queryKey: profileKeys.private(userId ?? ""),
    queryFn: userId ? () => getPrivateProfile(userId) : skipToken,
  });
};
