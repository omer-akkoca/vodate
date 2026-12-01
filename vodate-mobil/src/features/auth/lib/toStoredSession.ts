import type { Session } from "@supabase/supabase-js";

/**
 * Deep copy of the session before it goes into Redux. Immer freezes reducer
 * payloads in development; copying keeps supabase-js's own session object
 * mutable and guarantees a plain, serializable value in the store.
 */
export const toStoredSession = (session: Session | null): Session | null =>
  session ? (JSON.parse(JSON.stringify(session)) as Session) : null;
