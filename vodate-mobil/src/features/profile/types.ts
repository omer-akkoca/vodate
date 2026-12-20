import type { Tables } from "@src/core/supabase/database.types";

export type Profile = Pick<
  Tables<"profiles">,
  "id" | "username" | "display_name" | "avatar_url" | "onboarding_completed_at"
>;

/** Owner-only fields of `profile_private`: edit screen and settings. */
export type PrivateProfile = Pick<
  Tables<"profile_private">,
  | "phone"
  | "province_id"
  | "matching_enabled"
  | "notify_messages"
  | "notify_message_preview"
  | "notify_new_events"
>;

/** Notification switches stored in `profile_private`. */
export type NotificationPreference =
  "notify_messages" | "notify_message_preview" | "notify_new_events";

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

/** Light/dark choice; "system" follows the device setting. */
export type ThemePreference = "system" | "light" | "dark";

export interface ThemeState {
  preference: ThemePreference;
}

/** App language; "system" follows the device languages. */
export type LanguagePreference = "system" | "tr" | "en";

export interface LanguageState {
  preference: LanguagePreference;
}
