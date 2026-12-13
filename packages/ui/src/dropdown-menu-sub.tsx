import { cn } from "@hirelens/client-utils/cn";
import {
  RadioItem,
  SubContent,
  SubTrigger,
} from "@radix-ui/react-dropdown-menu";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, Ref } from "react";

const dropdownMenuSubTriggerVariants = cva(
  "flex cursor-default select-none items-center rounded-md px-2 py-1.5 text-sm outline-none focus:bg-surface-muted data-[state=open]:bg-surface-muted",
  {
    variants: {
      variant: {
        default: "",
        row: "cursor-pointer justify-between rounded px-3 py-2 text-fg hover:bg-surface-muted focus:bg-surface-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  variant = "default",
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof SubTrigger> &
  VariantProps<typeof dropdownMenuSubTriggerVariants> & {
    inset?: boolean;
    ref?: Ref<HTMLDivElement>;
  }) {
  return (
    <SubTrigger
      className={cn(
        dropdownMenuSubTriggerVariants({ variant }),
        inset && "pl-8",
        className
      )}
      ref={ref}
      {...props}
    >
      {children}
    </SubTrigger>
  );
}

const dropdownMenuSubContentVariants = cva(
  "z-50 min-w-40 overflow-hidden rounded-xl border border-border bg-surface p-1 text-fg shadow-md outline-none",
  {
    variants: {
      variant: {
        default: "",
        card: "rounded-md bg-white shadow-lg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function DropdownMenuSubContent({
  className,
  variant = "default",
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof SubContent> &
  VariantProps<typeof dropdownMenuSubContentVariants> & {
    ref?: Ref<HTMLDivElement>;
  }) {
  return (
    <SubContent
      className={cn(dropdownMenuSubContentVariants({ variant }), className)}
      ref={ref}
      {...props}
    />
  );
}

const dropdownMenuRadioItemVariants = cva(
  "relative flex cursor-default select-none items-center rounded-md px-2 py-1.5 pl-2 text-sm outline-none transition-colors focus:bg-surface-muted focus:text-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  {
    variants: {
      variant: {
        default: "",
        row: "cursor-pointer gap-2 rounded px-3 py-2 text-fg hover:bg-surface-muted focus:bg-surface-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function DropdownMenuRadioItem({
  className,
  children,
  variant = "default",
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof RadioItem> &
  VariantProps<typeof dropdownMenuRadioItemVariants> & {
    ref?: Ref<HTMLDivElement>;
  }) {
  return (
    <RadioItem
      className={cn(dropdownMenuRadioItemVariants({ variant }), className)}
      ref={ref}
      {...props}
    >
      {children}
    </RadioItem>
  );
}
