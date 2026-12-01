import "@src/core/i18n";
import "@src/core/theme/global.css";

import { QueryClientProvider } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { queryClient } from "@src/core/query/queryClient";
import { ThemeProvider } from "@src/core/theme";

/**
 * Infrastructure providers. Redux (`@src/store`) and auth (`@src/features/auth`)
 * are composed in `app/_layout.tsx` because core may not import them.
 */
export const AppProviders = ({ children }: PropsWithChildren) => (
  <SafeAreaProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>{children}</ThemeProvider>
    </QueryClientProvider>
  </SafeAreaProvider>
);
