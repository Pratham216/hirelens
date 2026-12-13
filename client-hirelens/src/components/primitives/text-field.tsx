import { cn } from "@hirelens/client-utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import type { InputHTMLAttributes, Ref } from "react";

const textFieldVariants = cva(
  "focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "rounded-md border-2 border-border-strong px-3 py-2 focus:border-brand-600",
        filter:
          "h-9 w-full rounded-lg border border-border bg-white px-2.5 text-sm focus:border-signal-500 focus:ring-2 focus:ring-signal-500/20",
        muted:
          "h-11 w-full rounded-xl border border-border bg-white px-4 text-fg text-sm shadow-2xs placeholder:text-fg-muted/80 focus:border-signal-500 focus:outline-none focus:ring-4 focus:ring-signal-500/10",
        search:
          "rounded-lg border border-border-strong bg-white py-2 pr-4 pl-10 transition-colors focus:border-signal-500 focus:ring-2 focus:ring-signal-500/20",
        compact:
          "rounded-md border border-border-strong bg-white px-2 py-1.5 text-fg text-xs focus:border-signal-500 focus:ring-1 focus:ring-signal-500",
        plain:
          "rounded border-none bg-white px-4 py-2 pr-10 text-fg shadow-sm placeholder:text-fg-muted",
        pill: "h-11 rounded-xl border border-border bg-white px-4 text-base text-fg shadow-2xs placeholder:text-fg-muted/70 focus:border-signal-500 focus:ring-4 focus:ring-signal-500/10",
        card: "rounded-2xl border-2 border-transparent bg-white px-4 py-2.5 text-fg text-sm shadow-sm placeholder:self-start focus:border-signal-500",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const INVALID_TOKENS = "border-danger-500 focus:border-danger-500 focus:ring-0";

const PLAIN_INVALID_TOKENS =
  "ring-1 ring-danger-500 focus:border-danger-500 focus:ring-1 focus:ring-danger-500";

const NUMBER_SPINNER_TOKENS =
  "appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "className">,
    VariantProps<typeof textFieldVariants> {
  invalid?: boolean;
  fullWidth?: boolean;
  ref?: Ref<HTMLInputElement>;
  className?: string;
}

export function TextField({
  variant,
  invalid = false,
  fullWidth = true,
  type,
  ref,
  className,
  ...props
}: TextFieldProps) {
  return (
    <input
      className={cn(
        textFieldVariants({ variant }),
        fullWidth && "w-full",
        type === "number" && NUMBER_SPINNER_TOKENS,
        invalid && variant === "plain" && PLAIN_INVALID_TOKENS,
        invalid && variant !== "plain" && INVALID_TOKENS,
        className
      )}
      ref={ref}
      type={type}
      {...props}
    />
  );
}
