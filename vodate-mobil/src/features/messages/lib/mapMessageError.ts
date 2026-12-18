import { z } from "zod";

export type MessageErrorKey =
  | "messages.errors.requestPending"
  | "messages.errors.requestNotAccepted"
  | "messages.errors.notAllowed"
  | "messages.errors.notMatched"
  | "messages.errors.matchingDisabled"
  | "messages.errors.invalid"
  | "common.errors.generic";

const byCode: ReadonlyMap<string, MessageErrorKey> = new Map([
  ["request_pending", "messages.errors.requestPending"],
  ["request_not_accepted", "messages.errors.requestNotAccepted"],
  ["message_not_allowed", "messages.errors.notAllowed"],
  ["not_matched", "messages.errors.notMatched"],
  ["matching_disabled", "messages.errors.matchingDisabled"],
  ["message_invalid", "messages.errors.invalid"],
]);

const errorSchema = z.object({
  message: z.string(),
  code: z.string().optional(),
});

/** Messaging RPC error (code in `message`) → i18n key. */
export const mapMessageError = (error: unknown): MessageErrorKey => {
  const parsed = errorSchema.safeParse(error);
  return (
    (parsed.success && byCode.get(parsed.data.message)) ||
    "common.errors.generic"
  );
};

/**
 * The request never got an answer from the database (no connection). Sending
 * again with the same message id is safe.
 */
export const isConnectionError = (error: unknown): boolean => {
  const parsed = errorSchema.safeParse(error);
  return parsed.success && !parsed.data.code;
};
