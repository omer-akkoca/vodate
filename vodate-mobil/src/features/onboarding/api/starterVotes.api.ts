import { supabase } from "@src/core/supabase/client";

/** Ids of the starter events every new user votes on, in admin order. */
export const getStarterEventIds = async (): Promise<string[]> => {
  const { data, error } = await supabase
    .from("starter_events")
    .select("event_id")
    .order("position");
  if (error) throw error;
  return data.map((row) => row.event_id);
};

/**
 * Which of `eventIds` the user has already voted on. The user filter is
 * explicit: RLS lets admins read everyone's votes.
 */
export const getVotedEventIds = async (
  userId: string,
  eventIds: readonly string[],
): Promise<string[]> => {
  if (eventIds.length === 0) return [];

  const { data, error } = await supabase
    .from("votes")
    .select("event_id")
    .eq("user_id", userId)
    .in("event_id", eventIds);
  if (error) throw error;
  return data.map((row) => row.event_id);
};
