import { cn } from "@hirelens/client-utils/cn";
import {
  Anchor,
  Arrow,
  Content,
  Portal,
  Root,
  Trigger,
} from "@radix-ui/react-popover";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";

export const Popover = Root;
export const PopoverTrigger = Trigger;
export const PopoverPortal = Portal;
export const PopoverAnchor = Anchor;

const popoverArrowVariants = cva("", {
  variants: {
    tone: {
      default: "",
      white: "fill-white",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export function PopoverArrow({
  className,
  tone = "default",
  ...props
}: ComponentPropsWithoutRef<typeof Arrow> &
  VariantProps<typeof popoverArrowVariants>) {
  return (
    <Arrow
      className={cn(popoverArrowVariants({ tone }), className)}
      {...props}
    />
  );
}

const popoverContentVariants = cva(
  "z-50 w-72 rounded-xl border border-border bg-surface p-4 text-fg shadow-md outline-none",
  {
    variants: {
      variant: {
        default: "",
        menu: "w-auto min-w-50 rounded border-border-strong bg-white p-1 shadow-lg",
        panel:
          "min-w-55 rounded-2xl border border-border bg-white p-2.5 shadow-xl",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function PopoverContent({
  className,
  align = "center",
  sideOffset = 8,
  variant,
  ...props
}: ComponentPropsWithoutRef<typeof Content> &
  VariantProps<typeof popoverContentVariants>) {
  return (
    <Portal>
      <Content
        align={align}
        className={cn(popoverContentVariants({ variant }), className)}
        sideOffset={sideOffset}
        {...props}
      />
    </Portal>
  );
}
