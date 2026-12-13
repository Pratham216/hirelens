import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { AlertDialog } from "radix-ui";
import { IconButton } from "@/components/primitives/icon-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";

const confirmActionVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold text-sm text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      tone: {
        danger:
          "bg-danger-500 hover:bg-danger-700 focus-visible:ring-danger-500",
        brand: "bg-brand-500 hover:bg-brand-700 focus-visible:ring-signal-500",
      },
    },
    defaultVariants: {
      tone: "danger",
    },
  }
);

export interface ConfirmActionProps
  extends VariantProps<typeof confirmActionVariants> {
  title: string;
  description: string;
  confirmText: string;
  cancelText?: string;
  isLoading?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm: () => void;
  showClose?: boolean;
  logoSrc?: string;
}

export function ConfirmAction({
  tone,
  title,
  description,
  confirmText,
  cancelText = "Cancel",
  isLoading = false,
  open,
  onOpenChange,
  onConfirm,
  showClose = false,
  logoSrc,
}: ConfirmActionProps) {
  return (
    <AlertDialog.Root onOpenChange={onOpenChange} open={open}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-overlay/50" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-11/12 max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-2xl focus:outline-none">
          {showClose ? (
            <div className="absolute top-4 right-4">
              <IconButton
                label="Close dialog"
                onClick={() => onOpenChange?.(false)}
                size="sm"
              >
                <X className="h-5 w-5" />
              </IconButton>
            </div>
          ) : null}
          {logoSrc ? (
            <div className="mb-3 flex justify-center">
              <img
                alt="HireLens logo"
                className="h-16 w-auto"
                height={64}
                src={logoSrc}
                width={37}
              />
            </div>
          ) : null}
          <div className="mb-2 flex items-start justify-between gap-3">
            <AlertDialog.Title className="font-semibold text-fg text-lg">
              {title}
            </AlertDialog.Title>
          </div>
          <AlertDialog.Description className="mb-6 text-fg-muted text-sm">
            {description}
          </AlertDialog.Description>
          <div className="flex justify-end gap-3">
            <AlertDialog.Cancel asChild>
              <SecondaryButton
                disabled={isLoading}
                onClick={() => onOpenChange?.(false)}
              >
                {cancelText}
              </SecondaryButton>
            </AlertDialog.Cancel>
            <button
              className={cn(confirmActionVariants({ tone }))}
              disabled={isLoading}
              onClick={onConfirm}
              type="button"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  {confirmText}
                </>
              ) : (
                confirmText
              )}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
