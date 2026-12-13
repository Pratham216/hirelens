import {
  Popover,
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverTrigger,
} from "@hirelens/ui/popover";
import type { ReactNode } from "react";

export interface MenuPopoverProps {
  trigger: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  sideOffset?: number;
  showArrow?: boolean;
  usePortal?: boolean;
  children: ReactNode;
}

export function MenuPopover({
  trigger,
  open,
  onOpenChange,
  sideOffset = 6,
  showArrow = false,
  usePortal = false,
  children,
}: MenuPopoverProps) {
  const content = (
    <PopoverContent sideOffset={sideOffset} variant="menu">
      {children}
      {showArrow ? <PopoverArrow tone="white" /> : null}
    </PopoverContent>
  );
  return (
    <Popover onOpenChange={onOpenChange} open={open}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      {usePortal ? <PopoverPortal>{content}</PopoverPortal> : content}
    </Popover>
  );
}
