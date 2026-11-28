import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Session } from '@supabase/supabase-js'

type AuthState = {
  session: Session | null
  loading: boolean
  error: string | null
}

const initialState: AuthState = {
  session: null,
  loading: true,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<Session | null>) {
      state.session = action.payload
      state.loading = false
    },
    setAuthError(state, action: PayloadAction<string>) {
      state.error = action.payload
    },
    clearAuthError(state) {
      state.error = null
    },
  },
})

export const { setSession, setAuthError, clearAuthError } = authSlice.actions
export default authSlice.reducer
