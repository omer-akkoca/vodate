import { z } from "zod";

import { supabase } from "@src/core/supabase/client";
import type { Database } from "@src/core/supabase/database.types";

const usernameStatusSchema = z.enum(["ok", "invalid", "taken"]);

/**
 * `ok`: available (also when it is the user's own current username).
 * `invalid`: not 3–20 chars of a-z 0-9 _ . — `taken`: used by someone else.
 */
export type UsernameStatus = z.infer<typeof usernameStatusSchema>;

/** Asks the database whether `username` can be used by the signed-in user. */
export const checkUsername = async (
  username: string,
): Promise<UsernameStatus> => {
  const { data, error } = await supabase.rpc("check_username", {
    p_username: username,
  });
  if (error) throw error;
  return usernameStatusSchema.parse(data);
};

export type CompleteOnboardingParams =
  Database["public"]["Functions"]["complete_onboarding"]["Args"];

/** Saves all onboarding answers and marks onboarding as completed. */
export const completeOnboarding = async (
  params: CompleteOnboardingParams,
): Promise<void> => {
  const { error } = await supabase.rpc("complete_onboarding", params);
  if (error) throw error;
};
