import { useTranslation } from "react-i18next";

import { formatShortDate } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import { getDayKind } from "../lib/messageDates";

interface DaySeparatorProps {
  date: Date;
}

export const DaySeparator = ({ date }: DaySeparatorProps) => {
  const { t } = useTranslation();
  const kind = getDayKind(date);

  return (
    <Text variant="caption" tone="tertiary" align="center" className="my-3">
      {kind === "other" ? formatShortDate(date) : t(`messages.day.${kind}`)}
    </Text>
  );
};
