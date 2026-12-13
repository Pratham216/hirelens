import { cn } from "@hirelens/client-utils/cn";
import {
  DialogContent,
  DialogDescription,
  DialogRoot,
  DialogTitle,
} from "@hirelens/ui/dialog";
import type { ReactNode } from "react";

export interface ModalFrameProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onEscapeKeyDown?: (event: Event) => void;
  onInteractOutside?: (event: Event) => void;
  onPointerDownOutside?: (event: Event) => void;
  className?: string;
  fullscreen?: boolean;
  drawer?: boolean;
  tall?: boolean;
  children: ReactNode;
}

export function getModalFrameVariant({
  fullscreen,
  drawer,
  tall,
}: {
  fullscreen: boolean;
  drawer: boolean;
  tall: boolean;
}): "fullscreen" | "drawer" | "frameTall" | "frame" {
  if (fullscreen) {
    return "fullscreen";
  }
  if (drawer) {
    return "drawer";
  }
  if (tall) {
    return "frameTall";
  }
  return "frame";
}

export function ModalFrame({
  open,
  onOpenChange,
  title,
  description,
  onEscapeKeyDown,
  onInteractOutside,
  onPointerDownOutside,
  className,
  fullscreen = false,
  drawer = false,
  tall = false,
  children,
}: ModalFrameProps) {
  const variant = getModalFrameVariant({ fullscreen, drawer, tall });
  const frameClassName =
    variant === "frame" || variant === "frameTall"
      ? "mx-4 w-full max-w-2xl overflow-y-auto"
      : "h-full overflow-y-auto";
  return (
    <DialogRoot onOpenChange={onOpenChange} open={open}>
      <DialogContent
        className={cn(frameClassName, className)}
        onEscapeKeyDown={onEscapeKeyDown}
        onInteractOutside={onInteractOutside}
        onPointerDownOutside={onPointerDownOutside}
        variant={variant}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{description}</DialogDescription>
        {children}
      </DialogContent>
    </DialogRoot>
  );
}
