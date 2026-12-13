import type React from "react";
import { NavigationButtons as BaseNavigationButtons } from "@/components/navigation/navigation-buttons";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";

interface AddCustomCompetencyButtonProps {
  onClick: () => void;
}

export function AddCustomCompetencyButton({
  onClick,
}: AddCustomCompetencyButtonProps) {
  return (
    <PrimaryButton onClick={onClick} size="sm">
      Add custom competency +
    </PrimaryButton>
  );
}

interface AddRemoveButtonsProps {
  onAdd: () => void;
  onRemove: () => void;
}

const AddRemoveButtons: React.FC<AddRemoveButtonsProps> = ({
  onAdd,
  onRemove,
}) => (
  <div className="flex justify-start gap-2">
    <PrimaryButton
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onAdd();
      }}
      size="sm"
    >
      Add
    </PrimaryButton>
    <SecondaryButton
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onRemove();
      }}
    >
      Remove
    </SecondaryButton>
  </div>
);

export { AddRemoveButtons };

interface SubmitButtonProps {
  isLoading: boolean;
  loadingText?: string;
  defaultText: string;
  disabled?: boolean;
  className?: string;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({
  isLoading,
  loadingText,
  defaultText,
  disabled = false,
}) => {
  const effectiveLoadingText =
    loadingText && loadingText.trim().length > 0
      ? loadingText
      : `${defaultText}...`;

  return (
    <PrimaryButton
      disabled={isLoading || disabled}
      fullWidth
      isLoading={isLoading}
      loadingText={effectiveLoadingText}
      size="md"
      type="submit"
    >
      {defaultText}
    </PrimaryButton>
  );
};

export const NavigationButtons: typeof BaseNavigationButtons =
  BaseNavigationButtons;

export { SubmitButton };
