import {
  DropdownMenu,
  DropdownMenuArrow,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@hirelens/ui/dropdown-menu";
import { isValidElement, type ReactNode } from "react";
import { DropdownTriggerButton } from "./dropdown-trigger-button";

interface MenuPlacement {
  align?: "start" | "center" | "end";
  sideOffset?: number;
  showArrow?: boolean;
}

export interface MenuShellProps {
  trigger: ReactNode;
  label?: ReactNode;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  variant?: "default" | "card";
  placement?: MenuPlacement;
}

function MenuSectionTitle({ children }: { children: ReactNode }) {
  return (
    <>
      <DropdownMenuLabel>{children}</DropdownMenuLabel>
      <DropdownMenuSeparator />
    </>
  );
}

export function MenuShell({
  trigger,
  label,
  children,
  open,
  onOpenChange,
  variant = "default",
  placement: { align = "start", sideOffset = 5, showArrow = false } = {},
}: MenuShellProps) {
  return (
    <DropdownMenu onOpenChange={onOpenChange} open={open}>
      <DropdownMenuTrigger asChild>
        {isValidElement(trigger) ? (
          trigger
        ) : (
          <DropdownTriggerButton>{trigger}</DropdownTriggerButton>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        onClick={(e) => {
          e.stopPropagation();
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
        sideOffset={sideOffset}
        variant={variant}
      >
        {label == null ? null : <MenuSectionTitle>{label}</MenuSectionTitle>}
        {children}
        {showArrow ? <DropdownMenuArrow tone="white" /> : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
