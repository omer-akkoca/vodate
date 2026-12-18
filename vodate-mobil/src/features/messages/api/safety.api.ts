import { supabase } from "@src/core/supabase/client";

import { toBlockedUser } from "../lib/mappers";
import { blockedUserRowSchema } from "../schemas/messages.schema";
import type { BlockedUser, ReportReason } from "../types";

export const blockUser = async (userId: string): Promise<void> => {
  const { error } = await supabase.rpc("block_user", { p_user_id: userId });
  if (error) throw error;
};

export const unblockUser = async (userId: string): Promise<void> => {
  const { error } = await supabase.rpc("unblock_user", { p_user_id: userId });
  if (error) throw error;
};

/** Users the signed-in user blocked, latest first. */
export const getBlockedUsers = async (): Promise<BlockedUser[]> => {
  const { data, error } = await supabase.rpc("get_blocked_users");
  if (error) throw error;
  return blockedUserRowSchema.array().parse(data).map(toBlockedUser);
};

export const reportUser = async (
  userId: string,
  reason: ReportReason,
): Promise<void> => {
  const { error } = await supabase.rpc("report_user", {
    p_user_id: userId,
    p_reason: reason,
  });
  if (error) throw error;
};
