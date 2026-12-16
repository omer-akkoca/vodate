import { Button, EmptyState } from "@src/shared/ui";

type ExploreEmptyStateProps = {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  isLoading?: boolean;
};

export const ExploreEmptyState: React.FC<ExploreEmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  isLoading,
}) => (
  <EmptyState
    icon={{ ios: "checkmark.seal.fill", android: "verified" }}
    title={title}
    description={description}
  >
    <Button
      label={actionLabel}
      onPress={onAction}
      loading={isLoading}
      className="mt-4"
    />
  </EmptyState>
);
