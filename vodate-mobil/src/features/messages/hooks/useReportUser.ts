import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { logger } from "@src/core/monitoring/logger";

import { reportUser } from "../api/safety.api";
import type { ReportReason } from "../types";
import { useBlockUser } from "./useBlockUser";

/** Reports a user, then offers to block them too. */
export const useReportUser = (userId: string, onReported: () => void) => {
  const { t } = useTranslation();
  const { block } = useBlockUser();

  const report = useMutation({
    mutationFn: (reason: ReportReason) => reportUser(userId, reason),
    onSuccess: () => {
      onReported();
      Alert.alert(
        t("messages.report.doneTitle"),
        t("messages.report.doneMessage"),
        [
          { text: t("messages.report.close"), style: "cancel" },
          {
            text: t("messages.block.confirm"),
            style: "destructive",
            onPress: () => block(userId),
          },
        ],
      );
    },
    onError: (error) => {
      logger.error("messages.report failed", error);
      Alert.alert(t("common.errors.generic"));
    },
  });

  return {
    report: (reason: ReportReason) => {
      if (!report.isPending) report.mutate(reason);
    },
  };
};
