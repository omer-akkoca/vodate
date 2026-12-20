import { createSlice } from "@reduxjs/toolkit";

import { pushPromptStateSchema } from "../schemas/notifications.schema";
import type { PushPromptState } from "../types";

const initialState: PushPromptState = { hasPrompted: false };

/**
 * Whether the push permission explanation was shown on this device. A device
 * fact: like theme and language, it survives sign-out.
 */
export const pushPromptSlice = createSlice({
  name: "pushPrompt",
  initialState,
  reducers: {
    prompted: (state) => {
      state.hasPrompted = true;
    },
  },
  selectors: {
    selectHasPromptedPush: (state) => state.hasPrompted,
  },
});

/** The part of the root state this feature knows about. */
export type PushPromptRootState = {
  [pushPromptSlice.reducerPath]: PushPromptState;
};

export const pushPromptReducer = pushPromptSlice.reducer;
export const pushPromptActions = pushPromptSlice.actions;
export const { selectHasPromptedPush } = pushPromptSlice.selectors;

/** Validates stored JSON; `null` when it doesn't match. */
export const parsePushPromptState = (raw: unknown): PushPromptState | null => {
  const result = pushPromptStateSchema.safeParse(raw);
  return result.success ? result.data : null;
};
