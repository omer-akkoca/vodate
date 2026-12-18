import { useQuery } from "@tanstack/react-query";

import { getBlockedUsers } from "../api/safety.api";
import { messagesKeys } from "./queryKeys";

export const useBlockedUsers = () =>
  useQuery({
    queryKey: messagesKeys.blockedUsers(),
    queryFn: getBlockedUsers,
    staleTime: 0,
  });
