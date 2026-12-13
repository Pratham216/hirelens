import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { Ref, TextareaHTMLAttributes } from "react";

const textareaFieldVariants = cva(
  "focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      resize: {
        vertical: "resize-y",
        none: "resize-none",
      },
      variant: {
        default:
          "rounded-md border-2 border-border-strong bg-white px-3 py-2 text-fg text-sm placeholder:text-fg-muted focus:border-brand-600",
        filter:
          "rounded border border-border-strong bg-white px-2 py-1.5 text-sm placeholder:text-xs focus:border-signal-500 focus:ring-2 focus:ring-signal-500",
        compact:
          "rounded-md border border-border-strong bg-white px-2 py-1.5 text-fg text-xs focus:border-signal-500 focus:ring-1 focus:ring-signal-500",
        muted:
          "rounded-lg border border-border-strong bg-surface-muted px-4 py-2 text-sm focus:border-signal-500 focus:bg-white focus:ring-2 focus:ring-brand-200",
        bare: "max-h-32 min-h-9 border-0 bg-transparent px-1.5 py-2 text-fg text-sm leading-snug placeholder:text-fg-muted",
        skill:
          "min-h-9 w-full overflow-hidden rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-fg text-sm leading-snug hover:border-border focus:border-signal-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-signal-500/10",
      },
    },
    defaultVariants: {
      variant: "default",
      resize: "vertical",
    },
  }
);

const INVALID_TOKENS = "border-danger-500 focus:border-danger-500 focus:ring-0";

export interface TextareaFieldProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className">,
    VariantProps<typeof textareaFieldVariants> {
  invalid?: boolean;
  fullWidth?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

export function TextareaField({
  variant,
  resize,
  invalid = false,
  fullWidth = true,
  rows = 3,
  ref,
  ...props
}: TextareaFieldProps) {
  return (
    <textarea
      className={cn(
        textareaFieldVariants({ variant, resize }),
        fullWidth && "w-full",
        invalid && INVALID_TOKENS
      )}
      ref={ref}
      rows={rows}
      {...props}
    />
  );
}
