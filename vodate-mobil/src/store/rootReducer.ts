import { combineReducers } from "@reduxjs/toolkit";

import { authReducer } from "@src/features/auth";

export const rootReducer = combineReducers({
  auth: authReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
