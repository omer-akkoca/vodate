import { useDispatch, useSelector } from "react-redux";

import type { PushPromptRootState } from "../store/pushPrompt.slice";

/** Typed Redux hooks scoped to this feature's slices (see useAuthStore). */
export const useNotificationsSelector =
  useSelector.withTypes<PushPromptRootState>();
export const useNotificationsDispatch = useDispatch;
