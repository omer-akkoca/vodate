import { configureStore } from "@reduxjs/toolkit";

import { loadPersistedState, startPersistence } from "./persistence";
import { rootReducer } from "./rootReducer";

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadPersistedState(),
});

startPersistence(store);

export type AppStore = typeof store;
export type AppDispatch = AppStore["dispatch"];
