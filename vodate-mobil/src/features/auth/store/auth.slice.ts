import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Session } from "@supabase/supabase-js";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthState {
  status: AuthStatus;
  session: Session | null;
}

const initialState: AuthState = {
  status: "loading",
  session: null,
};

/**
 * Current Supabase session. Written only by `AuthProvider` (from
 * `onAuthStateChange`); Supabase itself persists it to MMKV, so this slice is
 * not persisted.
 */
export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionChanged: (state, action: PayloadAction<Session | null>) => {
      state.session = action.payload;
      state.status = action.payload ? "authenticated" : "unauthenticated";
    },
    /** Common logout action; user-specific slices should reset on it too. */
    signedOut: (state) => {
      state.session = null;
      state.status = "unauthenticated";
    },
  },
  selectors: {
    selectSession: (state) => state.session,
    selectUser: (state) => state.session?.user ?? null,
    selectAuthStatus: (state) => state.status,
    selectIsAuthenticated: (state) => state.status === "authenticated",
  },
});

export const authReducer = authSlice.reducer;
export const authActions = authSlice.actions;
export const {
  selectSession,
  selectUser,
  selectAuthStatus,
  selectIsAuthenticated,
} = authSlice.selectors;

/** The part of the root state this feature knows about. */
export type AuthRootState = { [authSlice.reducerPath]: AuthState };
