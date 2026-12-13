import { cn } from "@hirelens/client-utils/cn";
import { Indicator, Root } from "@radix-ui/react-checkbox";
import { cva, type VariantProps } from "class-variance-authority";
import { Check } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

const checkboxVariants = cva(
  "peer h-4 w-4 shrink-0 rounded-sm border border-border bg-surface shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-brand-500 data-[state=checked]:bg-brand-500",
  {
    variants: {
      tone: {
        default: "",
        danger:
          "border-danger-500 data-[state=checked]:border-danger-500 data-[state=checked]:bg-danger-500",
        brand:
          "border-border-strong text-brand-500 accent-signal-500 focus:ring-signal-500",
      },
      size: {
        default: "",
        lg: "h-5 w-5 rounded border-2",
      },
    },
    defaultVariants: {
      tone: "default",
      size: "default",
    },
  }
);

export type CheckboxProps = ComponentPropsWithoutRef<typeof Root> &
  VariantProps<typeof checkboxVariants>;

export function Checkbox({
  className,
  tone = "default",
  size = "default",
  style,
  ...props
}: CheckboxProps) {
  return (
    <Root
      className={cn(checkboxVariants({ tone, size }), className)}
      style={style}
      {...props}
    >
      <Indicator className="flex items-center justify-center text-white">
        <Check className="h-3 w-3" />
      </Indicator>
    </Root>
  );
}
