import { supabase } from "@src/core/supabase/client";
import type { TablesUpdate } from "@src/core/supabase/database.types";

import type { PrivateProfile, Profile, Province } from "../types";

export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, onboarding_completed_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
};

/** Owner-only fields of `profile_private` (RLS: only the user and admins). */
export const getPrivateProfile = async (
  userId: string,
): Promise<PrivateProfile | null> => {
  const { data, error } = await supabase
    .from("profile_private")
    .select(
      "phone, province_id, matching_enabled, notify_messages, notify_message_preview, notify_new_events",
    )
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
};

export type ProfileUpdate = Pick<
  TablesUpdate<"profiles">,
  "display_name" | "avatar_url"
>;

export const updateProfile = async (
  userId: string,
  values: ProfileUpdate,
): Promise<void> => {
  const { error } = await supabase
    .from("profiles")
    .update(values)
    .eq("id", userId);
  if (error) throw error;
};

export type PrivateProfileUpdate = Pick<
  TablesUpdate<"profile_private">,
  | "phone"
  | "province_id"
  | "matching_enabled"
  | "notify_messages"
  | "notify_message_preview"
  | "notify_new_events"
>;

export const updatePrivateProfile = async (
  userId: string,
  values: PrivateProfileUpdate,
): Promise<void> => {
  const { error } = await supabase
    .from("profile_private")
    .update(values)
    .eq("id", userId);
  if (error) throw error;
};

/**
 * Soft-deletes the signed-in user's account: hidden from everyone and banned
 * from signing in again. Support can restore it on request.
 */
export const deleteMyAccount = async (): Promise<void> => {
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
};

/** All provinces (81 rows). */
export const getProvinces = async (): Promise<Province[]> => {
  const { data, error } = await supabase.from("provinces").select("id, name");
  if (error) throw error;
  return data;
};

const AVATAR_BUCKET = "avatars";

const contentTypes: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/**
 * Uploads a local image to `avatars/{userId}/…` and returns its public https
 * URL. The bucket accepts JPEG, PNG and WebP up to 5 MB.
 */
export const uploadAvatar = async (
  userId: string,
  localUri: string,
): Promise<string> => {
  const extension =
    localUri.split("?")[0]?.split(".").pop()?.toLowerCase() ?? "jpg";
  const contentType = contentTypes[extension] ?? "image/jpeg";
  const path = `${userId}/${Date.now()}.${contentTypes[extension] ? extension : "jpg"}`;

  const body = await (await fetch(localUri)).arrayBuffer();
  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, body, { contentType, upsert: true });
  if (error) throw error;

  return supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path).data.publicUrl;
};
