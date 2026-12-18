import { logger } from "@src/core/monitoring/logger";
import { supabase } from "@src/core/supabase/client";

/**
 * Listens to the user's private channel. `onChange` runs when a conversation
 * changed (new message, accepted request) and after every (re)connect, since
 * events sent while offline are lost. Returns the unsubscribe function.
 */
export const subscribeToConversationChanges = (
  userId: string,
  onChange: () => void,
): (() => void) => {
  let isActive = true;
  const channel = supabase
    .channel(`user:${userId}`, { config: { private: true } })
    .on("broadcast", { event: "conversation_changed" }, onChange);

  // The channel is private: the socket needs the user's token before joining.
  supabase.realtime
    .setAuth()
    .then(() => {
      if (!isActive) return;
      channel.subscribe((status, error) => {
        if (!isActive) return;
        if (status === "SUBSCRIBED") onChange();
        // supabase-js rejoins by itself.
        else if (error) logger.warn("messages.channel error", { status });
      });
    })
    .catch((error: unknown) => {
      logger.error("messages.channel auth failed", error);
    });

  return () => {
    isActive = false;
    void supabase.removeChannel(channel);
  };
};
