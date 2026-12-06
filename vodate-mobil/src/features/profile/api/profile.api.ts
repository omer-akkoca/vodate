import { supabase } from "@src/core/supabase/client";

import type { Profile } from "../types";

/** The `profiles` row of the given auth user, or null if it does not exist. */
export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, avatar_url, onboarding_completed_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
};
