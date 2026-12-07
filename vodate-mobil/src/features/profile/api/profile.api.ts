import { supabase } from "@src/core/supabase/client";

import type { Profile } from "../types";

export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, onboarding_completed_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
};
