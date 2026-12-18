import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { SelectSheet } from "@src/shared/ui";

import { useReportUser } from "../hooks/useReportUser";
import { REPORT_REASONS } from "../lib/reportReasons";

export const ReportUserSheetScreen = () => {
  const { t } = useTranslation();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { report } = useReportUser(userId, router.back);

  return (
    <SelectSheet
      title={t("messages.report.title")}
      items={REPORT_REASONS.map((reason, id) => ({
        id,
        name: t(`messages.report.reasons.${reason}`),
      }))}
      isLoading={false}
      initialId={null}
      labels={{
        search: t("common.selectSheet.search"),
        save: t("messages.report.submit"),
        empty: t("common.selectSheet.empty"),
      }}
      onSave={(id) => {
        const reason = REPORT_REASONS[id];
        if (reason) report(reason);
      }}
    />
  );
};
