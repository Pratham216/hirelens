import { cn } from "@hirelens/client-utils/cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SecondaryButton } from "@/components/primitives/secondary-button";

export interface SideDrawerToggleButtonProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function SideDrawerToggleButton({
  isOpen,
  onToggle,
}: SideDrawerToggleButtonProps) {
  return (
    <SecondaryButton
      aria-controls="candidate-filter-drawer"
      aria-expanded={isOpen}
      aria-label={isOpen ? "Close candidate filters" : "Open candidate filters"}
      className={cn(
        "fixed top-1/2 z-40 -translate-y-1/2 rounded-r-none rounded-l-xl py-2 pr-1 pl-2 shadow-lg transition-right duration-300 ease-in-out",
        isOpen ? "right-90" : "right-0"
      )}
      onClick={onToggle}
      title={isOpen ? "Close candidate filters" : "Open candidate filters"}
      tone="brand-solid"
      type="button"
    >
      {isOpen ? (
        <ChevronRight className="h-6 w-6" />
      ) : (
        <ChevronLeft className="h-6 w-6" />
      )}
    </SecondaryButton>
  );
}
