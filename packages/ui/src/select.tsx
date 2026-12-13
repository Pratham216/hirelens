import { cn } from "@hirelens/client-utils/cn";
import {
  Content,
  Icon,
  Item,
  ItemIndicator,
  ItemText,
  Portal,
  Root,
  ScrollDownButton,
  ScrollUpButton,
  Trigger,
  Value,
  Viewport,
} from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import type { ComponentPropsWithoutRef, Ref } from "react";

export const Select = Root;
export const SelectValue = Value;

export function SelectTrigger({
  className,
  children,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Trigger> & {
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <Trigger
      className={cn(
        "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-left text-fg text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-signal-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    >
      {children}
      <ChevronDown aria-hidden className="h-4 w-4 text-fg-muted" />
    </Trigger>
  );
}

export function SelectContent({
  className,
  children,
  position = "popper",
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Content> & {
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <Portal>
      <Content
        className={cn(
          "z-50 max-h-72 min-w-32 overflow-hidden rounded-xl border border-border bg-surface text-fg shadow-md outline-none",
          className
        )}
        position={position}
        ref={ref}
        {...props}
      >
        <SelectViewport>{children}</SelectViewport>
      </Content>
    </Portal>
  );
}

export function SelectViewport({
  className,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Viewport> & {
  ref?: Ref<HTMLDivElement>;
}) {
  return <Viewport className={cn("p-1", className)} ref={ref} {...props} />;
}

export function SelectItem({
  className,
  children,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof Item> & {
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <Item
      className={cn(
        "relative flex cursor-pointer select-none items-center justify-between rounded-md px-3 py-1.5 text-sm outline-none transition-colors focus:bg-surface-muted focus:text-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    >
      <ItemText>{children}</ItemText>
      <ItemIndicator className="inline-flex h-3.5 w-3.5 items-center justify-center">
        <Check className="h-3.5 w-3.5 text-brand-500" />
      </ItemIndicator>
    </Item>
  );
}

export function SelectScrollUpButton({
  className,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof ScrollUpButton> & {
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <ScrollUpButton
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className
      )}
      ref={ref}
      {...props}
    />
  );
}

export function SelectScrollDownButton({
  className,
  ref,
  ...props
}: ComponentPropsWithoutRef<typeof ScrollDownButton> & {
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <ScrollDownButton
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className
      )}
      ref={ref}
      {...props}
    />
  );
}

export const SelectIcon = Icon;
export const SelectItemText = ItemText;
export const SelectPortal = Portal;
