import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@hirelens/ui/tooltip";
import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "./icon-button";

export interface InfoTooltipProps {
  label: string;
  side?: "top" | "right" | "bottom" | "left";
  children: ReactNode;
}

export function InfoTooltip({
  label,
  side = "top",
  children,
}: InfoTooltipProps) {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex">
            <IconButton label={label} size="xs">
              <Info className="h-4 w-4" />
            </IconButton>
          </span>
        </TooltipTrigger>
        <TooltipContent side={side}>{children}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
