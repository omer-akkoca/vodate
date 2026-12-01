import type { User } from "@supabase/supabase-js";
import { z } from "zod";

import type { Profile, ProfileDetailItem, ProfileDetails } from "../types";

const MAX_ITEMS = 3;

const optionalText = z.string().trim().min(1).optional().catch(undefined);

// Provider metadata (Google, Apple, X) is untyped; only read what we need.
const metadataSchema = z
  .object({
    full_name: optionalText,
    name: optionalText,
    avatar_url: optionalText,
    picture: optionalText,
  })
  .catch({});

const clean = (value: string | null | undefined): string | undefined => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

const toItem = (
  field: ProfileDetailItem["field"],
  value: string | undefined,
): ProfileDetailItem | null => (value ? { field, value } : null);

export type SessionUser = Pick<User, "email" | "user_metadata">;

/**
 * What the profile screen shows: the avatar and at most three filled-in
 * fields. The `profiles` row wins over provider metadata.
 */
export const getProfileDetails = (
  profile: Profile | null,
  user: SessionUser | null,
): ProfileDetails => {
  const metadata = metadataSchema.parse(user?.user_metadata ?? {});

  const avatarUrl =
    clean(profile?.avatar_url) ??
    metadata.avatar_url ??
    metadata.picture ??
    null;

  const items = [
    toItem("name", metadata.full_name ?? metadata.name),
    toItem("username", clean(profile?.username)),
    toItem("email", clean(user?.email)),
  ]
    .filter((item): item is ProfileDetailItem => item !== null)
    .slice(0, MAX_ITEMS);

  return { avatarUrl, items };
};
