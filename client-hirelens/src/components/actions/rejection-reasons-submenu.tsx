import { cn } from "@hirelens/client-utils/cn";
import type React from "react";
import type { StageMenuWidth } from "@/constants/stage-menu.constants";
import { STAGE_MENU_WIDTH_CLASS } from "@/constants/stage-menu.constants";

export interface RejectionReasonsChipsProps {
  reasons: string[];
  width?: StageMenuWidth;
}

export const RejectionReasonsChips: React.FC<RejectionReasonsChipsProps> = ({
  reasons,
  width,
}) => {
  if (reasons.length === 0) {
    return null;
  }

  return (
    <div
      className={cn(
        "mt-1 flex min-w-0 max-w-full flex-col items-stretch gap-1",
        width ? STAGE_MENU_WIDTH_CLASS[width] : "w-full"
      )}
    >
      {reasons.map((reason) => (
        <span
          className="block w-full whitespace-normal break-words rounded bg-danger-100 px-2 py-1 text-left font-medium text-danger-900 text-xs leading-snug"
          key={reason}
        >
          {reason}
        </span>
      ))}
    </div>
  );
};

