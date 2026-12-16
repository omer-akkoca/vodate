import { useTranslation } from "react-i18next";

import { Button, EmptyState } from "@src/shared/ui";

interface MatchesFilterPromptProps {
  onPickFilter: () => void;
}

export const MatchesFilterPrompt = ({
  onPickFilter,
}: MatchesFilterPromptProps) => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon={{ ios: "line.3.horizontal.decrease", android: "filter_list" }}
      title={t("home.matches.filterPrompt.title")}
      description={t("home.matches.filterPrompt.description")}
    >
      <Button
        label={t("home.matches.pickFilter")}
        onPress={onPickFilter}
        className="mt-4"
        testID="matches-pick-filter"
      />
    </EmptyState>
  );
};
