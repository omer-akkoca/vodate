import { createMMKV } from "react-native-mmkv";

import { storageIds } from "./keys";

/** General purpose app storage (persisted client state). */
export const appStorage = createMMKV({ id: storageIds.app });

/** Holds the Supabase auth session. Kept separate so it can be wiped alone. */
export const authStorage = createMMKV({ id: storageIds.auth });
