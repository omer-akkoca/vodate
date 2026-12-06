import { z } from "zod";

import { supabase } from "@src/core/supabase/client";
import type { Database } from "@src/core/supabase/database.types";

import type { District, Province } from "../types";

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

/** All provinces (81 rows). */
export const getProvinces = async (): Promise<Province[]> => {
  const { data, error } = await supabase.from("provinces").select("id, name");
  if (error) throw error;
  return data;
};

/** Districts of one province. */
export const getDistricts = async (provinceId: number): Promise<District[]> => {
  const { data, error } = await supabase
    .from("districts")
    .select("id, name, province_id")
    .eq("province_id", provinceId);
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

export type CompleteOnboardingParams =
  Database["public"]["Functions"]["complete_onboarding"]["Args"];

/** Saves all onboarding answers and marks onboarding as completed. */
export const completeOnboarding = async (
  params: CompleteOnboardingParams,
): Promise<void> => {
  const { error } = await supabase.rpc("complete_onboarding", params);
  if (error) throw error;
};
