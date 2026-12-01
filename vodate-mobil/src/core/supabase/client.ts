import { createClient, type SupportedStorage } from "@supabase/supabase-js";
import { AppState } from "react-native";

import { env } from "@src/core/config/env";
import { storageKeys } from "@src/core/storage/keys";
import { authStorage } from "@src/core/storage/mmkv";

import type { Database } from "./database.types";

const mmkvAuthStorage: SupportedStorage = {
  getItem: (key) => authStorage.getString(key) ?? null,
  setItem: (key, value) => {
    authStorage.set(key, value);
  },
  removeItem: (key) => {
    authStorage.remove(key);
  },
};

export const supabase = createClient<Database>(
  env.EXPO_PUBLIC_SUPABASE_URL,
  env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      storage: mmkvAuthStorage,
      storageKey: storageKeys.supabaseSession,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: "pkce",
    },
  },
);

// Refresh tokens only while the app is in the foreground.
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    void supabase.auth.startAutoRefresh();
  } else {
    void supabase.auth.stopAutoRefresh();
  }
});
