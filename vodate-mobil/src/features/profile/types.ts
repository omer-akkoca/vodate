import type { Tables } from "@src/core/supabase/database.types";

export type Profile = Pick<
  Tables<"profiles">,
  "id" | "username" | "display_name" | "avatar_url" | "onboarding_completed_at"
>;

/** Owner-only fields of `profile_private` shown on the edit screen. */
export type PrivateProfile = Pick<
  Tables<"profile_private">,
  "phone" | "province_id"
>;

export interface ProfileDetails {
  avatarUrl: string | null;
  displayName: string | null;
  username: string | null;
}

/** A row of `provinces` as shown in a picker. */
export interface Place {
  id: number;
  name: string;
}

/** Province found from the device location (or picked when abroad). */
export interface LocatedProvince {
  provinceId: number;
}

export type Province = Pick<Tables<"provinces">, "id" | "name">;
