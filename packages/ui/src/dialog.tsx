import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentPropsWithoutRef } from "react";

const DialogRoot = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;
const DialogPortal = DialogPrimitive.Portal;

function DialogOverlay({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        "fixed inset-0 z-50 bg-overlay/50 transition-opacity data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0 data-[state=open]:opacity-100",
        className
      )}
      {...props}
    />
  );
}

const dialogContentVariants = cva(
  "fixed top-1/2 left-1/2 z-50 max-h-dialog w-full max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-surface p-6 shadow-lg",
  {
    variants: {
      variant: {
        default: "",
        frame:
          "max-h-dialog max-w-2xl overflow-y-auto rounded-2xl border-0 bg-white p-0 shadow-xl",
        frameTall:
          "max-h-dialog-lg max-w-2xl overflow-y-auto rounded-2xl border-0 bg-white p-0 shadow-xl",
        shell:
          "fixed top-1/2 left-1/2 flex max-h-dialog -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-2xl border-0 bg-white p-0 shadow-2xl focus:outline-none",
        shellCompact:
          "fixed top-1/2 left-1/2 flex max-h-dialog-sm w-full max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border-0 bg-white p-0 shadow-2xl focus:outline-none sm:mx-4",
        fullscreen:
          "inset-0 top-0 left-0 h-full max-w-none translate-x-0 translate-y-0 overflow-y-auto rounded-none border-0 bg-white p-0 shadow-2xl",
        drawer:
          "top-0 right-0 left-auto h-full max-h-screen w-7/8 max-w-5xl translate-x-0 translate-y-0 overflow-y-auto rounded-l-2xl border-0 bg-white p-0 shadow-2xl data-[state=closed]:animate-drawer-out data-[state=open]:animate-drawer-in",
      },
      size: {
        sm: "w-11/12 max-w-sm",
        md: "w-11/12 max-w-md",
        lg: "w-full max-w-lg",
        xl: "w-full max-w-2xl",
        xxl: "w-full max-w-3xl",
        preview: "w-[min(96vw,72rem)] max-w-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function DialogContent({
  className,
  variant = "default",
  size,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Content> &
  VariantProps<typeof dialogContentVariants>) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        className={cn(dialogContentVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("font-semibold text-fg text-lg", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-fg-muted text-sm", className)}
      {...props}
    />
  );
}

export {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
};
