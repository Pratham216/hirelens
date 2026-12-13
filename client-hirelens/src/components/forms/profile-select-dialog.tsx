import { cn } from "@hirelens/client-utils/cn";
import { ModalShell } from "@/components/primitives/modal-shell";
import { OptionCardButton } from "@/components/primitives/option-card-button";
import { PrimaryButton } from "@/components/primitives/primary-button";

export function ProfileSelectDialog({
  open,
  onClose,
  options,
  selectedProfileIndex,
  onSelectProfile,
  onGenerate,
  isGenerating,
}: ProfileSelectDialogProps) {
  return (
    <ModalShell
      footer={
        <PrimaryButton
          disabled={isGenerating || options.length === 0}
          fullWidth
          isLoading={isGenerating}
          loadingText="Generating..."
          onClick={onGenerate}
          size="lg"
        >
          <span>Generate Job Posting Link</span>
        </PrimaryButton>
      }
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
      open={open}
      size="md"
      title="Choose Profile To Post Job"
    >
      <div className="flex flex-col gap-3">
        {options.map((option) => {
          const isSelected = selectedProfileIndex === option.index;
          return (
            <OptionCardButton
              key={option.index}
              onClick={() => onSelectProfile(option.index)}
              selected={isSelected}
              size="sm"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex h-4 w-4 items-center justify-center rounded-full border",
                    isSelected ? "border-brand-500" : "border-border-strong"
                  )}
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      isSelected ? "bg-brand-500" : "bg-transparent"
                    )}
                  />
                </span>
                <span
                  className={cn(
                    "font-medium text-sm",
                    isSelected ? "text-brand-500" : "text-fg"
                  )}
                >
                  {option.name}
                </span>
              </div>
            </OptionCardButton>
          );
        })}
      </div>
    </ModalShell>
  );
}

export interface ProfileSelectDialogProps {
  open: boolean;
  onClose: () => void;
  options: OrganizationProfileOption[];
  selectedProfileIndex: number;
  onSelectProfile: (index: number) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

interface OrganizationProfileOption {
  index: number;
  name: string;
}
