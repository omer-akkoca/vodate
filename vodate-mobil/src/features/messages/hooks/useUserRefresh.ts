import { useState } from "react";

/** Pull-to-refresh state: only a refresh the user started shows the spinner. */
export const useUserRefresh = (refetch: () => Promise<unknown>) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  return { isRefreshing, refresh: () => void refresh() };
};
