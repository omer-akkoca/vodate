import { useDispatch, useSelector } from "react-redux";

import type { AuthRootState } from "../store/auth.slice";

/**
 * Typed Redux hooks scoped to the auth slice. Features may not import
 * `@src/store`, so they cannot use `useAppSelector`; these are the feature-level
 * equivalent and only see the `auth` key.
 */
export const useAuthSelector = useSelector.withTypes<AuthRootState>();
export const useAuthDispatch = useDispatch;
