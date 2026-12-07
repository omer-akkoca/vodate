import { useSession } from "@src/features/auth";

import { getProfileDetails } from "../lib/getProfileDetails";
import { useProfile } from "./useProfile";

export const useProfileDetails = () => {
  const { user } = useSession();
  const query = useProfile();
  const details = getProfileDetails(query.data ?? null, user);
  return { ...query, details };
};
