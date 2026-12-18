import { useQuery } from "@tanstack/react-query";

import { getThread } from "../api/messages.api";
import { messagesKeys } from "./queryKeys";

/** The other user and what the signed-in user can do in the thread. */
export const useThread = (userId: string) =>
  useQuery({
    queryKey: messagesKeys.thread(userId),
    queryFn: () => getThread(userId),
    staleTime: 0,
  });
