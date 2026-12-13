import { DropdownMenuSub } from "@hirelens/ui/dropdown-menu";
import {
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@hirelens/ui/dropdown-menu-sub";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export interface SubmenuRowProps {
  label: ReactNode;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SubmenuRow({
  label,
  children,
  open,
  onOpenChange,
}: SubmenuRowProps) {
  return (
    <DropdownMenuSub onOpenChange={onOpenChange} open={open}>
      <DropdownMenuSubTrigger
        onSelect={(e) => {
          e.preventDefault();
        }}
        variant="row"
      >
        <span>{label}</span>
        <ChevronRight className="h-4 w-4" />
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        alignOffset={-5}
        className="z-50 min-w-55"
        sideOffset={5}
        variant="card"
      >
        {children}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
