import { ModalFrame } from "@/components/primitives/modal-frame";
import { PrimaryButton } from "@/components/primitives/primary-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { TextField } from "@/components/primitives/text-field";

interface UrlInputDialogProps {
  title: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function UrlInputDialog({
  title,
  placeholder,
  value,
  onChange,
  onSubmit,
  onCancel,
}: UrlInputDialogProps) {
  return (
    <ModalFrame
      description={placeholder}
      onOpenChange={(open) => {
        if (!open) {
          onCancel();
        }
      }}
      open
      title={title}
    >
      <div className="p-6">
        <div className="mb-4">
          <TextField
            autoFocus
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                onSubmit();
              }
            }}
            placeholder={placeholder}
            type="text"
            value={value}
          />
        </div>
        <div className="flex justify-end gap-2">
          <SecondaryButton onClick={onCancel}>Cancel</SecondaryButton>
          <PrimaryButton onClick={onSubmit} size="sm">
            OK
          </PrimaryButton>
        </div>
      </div>
    </ModalFrame>
  );
}
