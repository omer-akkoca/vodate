import { useSession } from "@src/features/auth";

import { getProfileDetails } from "../lib/getProfileDetails";
import { useProfile } from "./useProfile";

/** Profile query plus the details to show for the signed-in user. */
export const useProfileDetails = () => {
  const { user } = useSession();
  const query = useProfile();
  const details = getProfileDetails(query.data ?? null, user);
  return { ...query, details };
};
