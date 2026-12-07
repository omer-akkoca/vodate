import { supabase } from "@src/core/supabase/client";

import { toEventResults } from "../lib/eventResults";
import type { EventResults } from "../types";

/** Votes for `sideId` and returns the event's updated results. */
export const castVote = async (
  eventId: string,
  sideId: string,
): Promise<EventResults> => {
  const { data, error } = await supabase.rpc("cast_vote", {
    p_event_id: eventId,
    p_side_id: sideId,
  });
  if (error) throw error;
  return toEventResults(data);
};

/** Results of an event the current user has already voted on. */
export const getEventResults = async (
  eventId: string,
): Promise<EventResults> => {
  const { data, error } = await supabase.rpc("get_event_results", {
    p_event_id: eventId,
  });
  if (error) throw error;
  return toEventResults(data);
};
