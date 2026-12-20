import { logger } from "@src/core/monitoring/logger";
import { storageKeys } from "@src/core/storage/keys";
import { appStorage } from "@src/core/storage/mmkv";
import { parseMatchFilters } from "@src/features/home";
import { parsePushPromptState } from "@src/features/notifications";
import { parseOnboardingState } from "@src/features/onboarding";
import { parseLanguageState, parseThemeState } from "@src/features/profile";

import type { RootState } from "./rootReducer";

/** The subset of MMKV this module needs (lets tests pass a fake). */
export interface PersistStorage {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
}

type PersistedSlices = {
  [K in keyof RootState]?: {
    key: string;
    /** Validates stored JSON; `null` drops it and the slice starts fresh. */
    parse: (raw: unknown) => RootState[K] | null;
  };
};

/** Slices written to MMKV. Server data never goes here. */
export const persistedSlices: PersistedSlices = {
  matchFilters: { key: storageKeys.matchFilters, parse: parseMatchFilters },
  // Onboarding answers survive an app restart; the slice resets (and so
  // overwrites this) on sign-out, session loss and after completion.
  onboarding: {
    key: storageKeys.onboardingDraft,
    parse: parseOnboardingState,
  },
  theme: { key: storageKeys.theme, parse: parseThemeState },
  language: { key: storageKeys.language, parse: parseLanguageState },
  pushPrompt: { key: storageKeys.pushPrompt, parse: parsePushPromptState },
};

const entries = (slices: PersistedSlices) =>
  Object.entries(slices) as [
    keyof RootState,
    NonNullable<PersistedSlices[keyof RootState]>,
  ][];

/** Stored slices for `configureStore({ preloadedState })`. */
export const loadPersistedState = (
  storage: PersistStorage = appStorage,
  slices: PersistedSlices = persistedSlices,
): Partial<RootState> => {
  const state: Partial<Record<keyof RootState, unknown>> = {};
  for (const [name, { key, parse }] of entries(slices)) {
    const json = storage.getString(key);
    if (json === undefined) continue;
    try {
      const value = parse(JSON.parse(json));
      if (value !== null) state[name] = value;
      else
        logger.warn("store.persistence invalid state dropped", { slice: name });
    } catch {
      logger.warn("store.persistence unreadable state dropped", {
        slice: name,
      });
    }
  }
  return state as Partial<RootState>;
};

interface PersistableStore {
  getState: () => RootState;
  subscribe: (listener: () => void) => () => void;
}

/** Writes each persisted slice to storage whenever it changes. */
export const startPersistence = (
  store: PersistableStore,
  storage: PersistStorage = appStorage,
  slices: PersistedSlices = persistedSlices,
): (() => void) => {
  const last = new Map<keyof RootState, unknown>();
  for (const [name] of entries(slices)) last.set(name, store.getState()[name]);

  return store.subscribe(() => {
    const state = store.getState();
    for (const [name, { key }] of entries(slices)) {
      if (state[name] === last.get(name)) continue;
      last.set(name, state[name]);
      storage.set(key, JSON.stringify(state[name]));
    }
  });
};
