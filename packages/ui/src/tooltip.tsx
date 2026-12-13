import { cn } from "@hirelens/client-utils/cn";
import {
  Arrow,
  Content,
  Portal,
  Provider,
  Root,
  Trigger,
} from "@radix-ui/react-tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";

export const TooltipProvider = Provider;
export const Tooltip = Root;
export const TooltipTrigger = Trigger;
export const TooltipPortal = Portal;

const tooltipArrowVariants = cva("", {
  variants: {
    tone: {
      default: "",
      dark: "fill-fg",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export function TooltipArrow({
  className,
  tone = "default",
  ...props
}: ComponentPropsWithoutRef<typeof Arrow> &
  VariantProps<typeof tooltipArrowVariants>) {
  return (
    <Arrow
      className={cn(tooltipArrowVariants({ tone }), className)}
      {...props}
    />
  );
}

export type TooltipContentProps = ComponentPropsWithoutRef<typeof Content> & {
  variant?: "dark" | "light";
};

export function TooltipContent({
  className,
  sideOffset = 4,
  variant = "dark",
  children,
  ...props
}: TooltipContentProps) {
  return (
    <Content
      className={cn(
        "z-50 max-w-72 rounded-xl px-2 py-1.5 text-xs shadow-md outline-none",
        variant === "dark" && "bg-fg text-surface",
        variant === "light" &&
          "overflow-hidden border border-border bg-surface px-3 py-1.5 text-fg",
        className
      )}
      sideOffset={sideOffset}
      {...props}
    >
      {children}
    </Content>
  );
}
