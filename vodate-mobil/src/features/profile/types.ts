import type { Tables } from "@src/core/supabase/database.types";

export type Profile = Pick<
  Tables<"profiles">,
  "id" | "username" | "display_name" | "avatar_url" | "onboarding_completed_at"
>;

export interface ProfileDetails {
  avatarUrl: string | null;
  displayName: string | null;
  username: string | null;
}
