import type { Tables } from "@src/core/supabase/database.types";

export type Profile = Pick<
  Tables<"profiles">,
  "id" | "username" | "display_name" | "avatar_url" | "onboarding_completed_at"
>;

export type ProfileField = "name" | "username" | "email";

export interface ProfileDetailItem {
  field: ProfileField;
  value: string;
}

export interface ProfileDetails {
  avatarUrl: string | null;
  items: ProfileDetailItem[];
}
