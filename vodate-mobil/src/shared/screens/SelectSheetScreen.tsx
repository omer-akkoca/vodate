import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";

import { isFitContentParam } from "@src/shared/lib/selectSheetFitsContent";
import {
  getSelectSheetRequest,
  subscribeSelectSheetRequests,
} from "@src/shared/lib/selectSheetStore";
import { SelectSheet } from "@src/shared/ui";

export const SelectSheetScreen = () => {
  const { t } = useTranslation();
  const { id, fit } = useLocalSearchParams<{ id: string; fit?: string }>();
  const getRequest = useCallback(() => getSelectSheetRequest(id), [id]);
  const request = useSyncExternalStore(
    subscribeSelectSheetRequests,
    getRequest,
  );

  useEffect(() => {
    if (!request && router.canGoBack()) router.back();
  }, [request]);

  if (!request) return null;

  return (
    <SelectSheet
      title={request.title}
      items={request.items}
      isLoading={request.isLoading}
      searchable={request.searchable}
      fitContent={isFitContentParam({ fit })}
      initialId={request.value}
      labels={{
        search: t("common.selectSheet.search"),
        save: t("common.selectSheet.save"),
        empty: t("common.selectSheet.empty"),
      }}
      onSave={(selectedId) => {
        request.onChange(selectedId);
        router.back();
      }}
    />
  );
};
