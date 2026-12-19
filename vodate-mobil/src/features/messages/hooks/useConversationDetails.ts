import { useQuery } from "@tanstack/react-query";

import { getConversationDetails } from "../api/messages.api";
import { messagesKeys } from "./queryKeys";

/** The other user's profile and the signed-in user's agreement with them. */
export const useConversationDetails = (userId: string) =>
  useQuery({
    queryKey: messagesKeys.details(userId),
    queryFn: () => getConversationDetails(userId),
  });
