import { cn } from "@hirelens/client-utils/cn";
import {
  Arrow,
  CheckboxItem,
  Content,
  Item,
  ItemIndicator,
  Label,
  Portal,
  RadioGroup,
  Root,
  Separator,
  Sub,
  Trigger,
} from "@radix-ui/react-dropdown-menu";
import type { VariantProps } from "class-variance-authority";
import { Check } from "lucide-react";
import type { ComponentPropsWithoutRef, Ref } from "react";
import {
  dropdownMenuArrowVariants,
  dropdownMenuCheckboxItemVariants,
  dropdownMenuContentVariants,
  dropdownMenuIndicatorVariants,
  dropdownMenuItemVariants,
  dropdownMenuSeparatorVariants,
} from "./dropdown-menu-variants";

export const DropdownMenu = Root;
export const DropdownMenuTrigger = Trigger;
export const DropdownMenuPortal = Portal;

export function DropdownMenuItemIndicator({
  className,
  tone = "default",
  ...props
}: ComponentPropsWithoutRef<typeof ItemIndicator> &
  VariantProps<typeof dropdownMenuIndicatorVariants>) {
  return (
    <ItemIndicator
      className={cn(dropdownMenuIndicatorVariants({ tone }), className)}
      {...props}
    />
  );
}

export function DropdownMenuArrow({
  className,
  tone = "default",
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Arrow> &
  VariantProps<typeof dropdownMenuArrowVariants> & {
    ref?: Ref<SVGSVGElement>;
  }) {
  return (
    <Arrow
      className={cn(dropdownMenuArrowVariants({ tone }), className)}
      ref={ref}
      {...props}
    />
  );
}

export function DropdownMenuContent({
  className,
  variant = "default",
  sideOffset = 4,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Content> &
  VariantProps<typeof dropdownMenuContentVariants> & {
    ref?: Ref<HTMLDivElement>;
  }) {
  return (
    <Portal>
      <Content
        className={cn(dropdownMenuContentVariants({ variant }), className)}
        ref={ref}
        sideOffset={sideOffset}
        {...props}
      />
    </Portal>
  );
}

export function DropdownMenuSeparator({
  className,
  tone = "default",
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Separator> &
  VariantProps<typeof dropdownMenuSeparatorVariants> & {
    ref?: Ref<HTMLDivElement>;
  }) {
  return (
    <Separator
      className={cn(dropdownMenuSeparatorVariants({ tone }), className)}
      ref={ref}
      {...props}
    />
  );
}

export function DropdownMenuLabel({
  className,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Label> & {
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <Label
      className={cn("px-2 py-1.5 font-semibold text-xs", className)}
      ref={ref}
      {...props}
    />
  );
}

export function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Item> &
  VariantProps<typeof dropdownMenuItemVariants> & {
    inset?: boolean;
    ref?: Ref<HTMLDivElement>;
  }) {
  return (
    <Item
      className={cn(
        dropdownMenuItemVariants({ variant }),
        inset && "pl-8",
        className
      )}
      ref={ref}
      {...props}
    />
  );
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  variant = "default",
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof CheckboxItem> &
  VariantProps<typeof dropdownMenuCheckboxItemVariants> & {
    ref?: Ref<HTMLDivElement>;
  }) {
  return (
    <CheckboxItem
      checked={checked}
      className={cn(dropdownMenuCheckboxItemVariants({ variant }), className)}
      ref={ref}
      {...props}
    >
      <span className="mr-2 inline-flex h-4 w-4 items-center justify-center rounded-sm border border-border bg-surface shadow">
        <ItemIndicator>
          <Check className="h-3 w-3 text-white" />
        </ItemIndicator>
      </span>
      {children}
    </CheckboxItem>
  );
}

export const DropdownMenuSub = Sub;

export const DropdownMenuRadioGroup = RadioGroup;
