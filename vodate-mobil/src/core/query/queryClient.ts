import { QueryClient } from "@tanstack/react-query";

import { bindQueryFocusToAppState } from "./reactNative";

bindQueryFocusToAppState();

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,
    },
    mutations: {
      retry: 0,
    },
  },
});
