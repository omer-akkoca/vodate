import { getProfileDetails } from "../lib/getProfileDetails";
import { useProfile } from "./useProfile";

export const useProfileDetails = () => {
  const query = useProfile();
  const details = getProfileDetails(query.data ?? null);
  return { ...query, details };
};
