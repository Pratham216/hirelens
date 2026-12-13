import {
  DialogContent,
  DialogDescription,
  DialogRoot,
  DialogTitle,
} from "@hirelens/ui/dialog";
import { X } from "lucide-react";
import type { ReactNode, UIEventHandler } from "react";
import { IconButton } from "@/components/primitives/icon-button";

export interface ModalShellProps {
  size?: "sm" | "md" | "lg" | "xl" | "xxl";
  variant?: "shell" | "shellCompact";
  title: string;
  description?: string;
  hideHeaderText?: boolean;
  closeButtonTone?: "muted" | "on-dark";
  children?: ReactNode;
  footer?: ReactNode;
  headerActions?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onBodyScroll?: UIEventHandler<HTMLDivElement>;
}

function ModalCloseButton({
  onClose,
  tone = "muted",
}: {
  onClose: () => void;
  tone?: "muted" | "on-dark";
}) {
  return (
    <IconButton label="Close" onClick={onClose} tone={tone} type="button">
      <X className="h-6 w-6" />
    </IconButton>
  );
}

function ModalHeaderActions({
  headerActions,
  onOpenChange,
  closeButtonTone = "muted",
}: {
  headerActions?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  closeButtonTone?: "muted" | "on-dark";
}) {
  if (!(onOpenChange || headerActions)) {
    return null;
  }
  return (
    <div className="flex items-center gap-2">
      {headerActions}
      {onOpenChange ? (
        <ModalCloseButton
          onClose={() => onOpenChange(false)}
          tone={closeButtonTone}
        />
      ) : null}
    </div>
  );
}

function ModalVisibleHeader({
  title,
  headerActions,
  onOpenChange,
}: {
  title: string;
  headerActions?: ReactNode;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between bg-white px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="h-6 w-0.75 rounded-full bg-brand-500" />
        <DialogTitle>{title}</DialogTitle>
      </div>
      <ModalHeaderActions
        headerActions={headerActions}
        onOpenChange={onOpenChange}
      />
    </div>
  );
}

function ModalHiddenHeader({
  title,
  description,
  headerActions,
  onOpenChange,
  closeButtonTone = "muted",
}: {
  title: string;
  description?: string;
  headerActions?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  closeButtonTone?: "muted" | "on-dark";
}) {
  return (
    <>
      <DialogTitle className="sr-only">{title}</DialogTitle>
      {description ? (
        <DialogDescription className="sr-only">{description}</DialogDescription>
      ) : null}
      {onOpenChange || headerActions ? (
        <div className="absolute top-4 right-4 z-10">
          <ModalHeaderActions
            closeButtonTone={closeButtonTone}
            headerActions={headerActions}
            onOpenChange={onOpenChange}
          />
        </div>
      ) : null}
    </>
  );
}

export function ModalShell({
  size = "md",
  variant = "shell",
  title,
  description,
  hideHeaderText = false,
  closeButtonTone = "muted",
  children,
  footer,
  headerActions,
  open,
  onOpenChange,
  onBodyScroll,
}: ModalShellProps) {
  return (
    <DialogRoot onOpenChange={onOpenChange} open={open}>
      <DialogContent
        size={size}
        variant={variant}
        {...(description ? {} : { "aria-describedby": undefined })}
      >
        {hideHeaderText ? (
          <ModalHiddenHeader
            closeButtonTone={closeButtonTone}
            description={description}
            headerActions={headerActions}
            onOpenChange={onOpenChange}
            title={title}
          />
        ) : (
          <ModalVisibleHeader
            headerActions={headerActions}
            onOpenChange={onOpenChange}
            title={title}
          />
        )}
        {description && !hideHeaderText ? (
          <div className="px-6 pb-2">
            <DialogDescription>{description}</DialogDescription>
          </div>
        ) : null}
        {children ? (
          <div
            className="min-h-0 flex-1 overflow-y-auto"
            onScroll={onBodyScroll}
          >
            <div className="px-6 pb-4">{children}</div>
          </div>
        ) : null}
        {footer ? (
          <div className="sticky bottom-0 flex justify-end gap-3 bg-white px-6 pt-2 pb-6">
            {footer}
          </div>
        ) : null}
      </DialogContent>
    </DialogRoot>
  );
}
