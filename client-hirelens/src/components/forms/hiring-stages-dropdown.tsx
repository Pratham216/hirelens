import { DropdownTriggerButton } from "@/components/primitives/dropdown-trigger-button";
import { HIRING_STAGES_VIEW } from "@hirelens/contracts/hiring-stages";
import { ChevronDown } from "lucide-react";
import type { FC } from "react";
import { CheckboxMenuItem } from "@/components/primitives/checkbox-menu-item";
import { MenuShell } from "@/components/primitives/menu-shell";

export interface HiringStagesDropdownProps {
  selectedStages: string[];
  hiringStageCounts: Record<string, number>;
  onStageSelect: (stage: string) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const HiringStagesDropdown: FC<HiringStagesDropdownProps> = ({
  selectedStages,
  hiringStageCounts,
  onStageSelect,
  isOpen,
  onOpenChange,
}) => {
  return (
    <MenuShell
      onOpenChange={onOpenChange}
      open={isOpen}
      placement={{ align: "start", showArrow: true, sideOffset: 5 }}
      trigger={
        <DropdownTriggerButton>
          <span className="whitespace-nowrap">Hiring Stages</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-fg-muted" />
        </DropdownTriggerButton>
      }
    >
      <div className="max-h-72 overflow-y-auto">
        {HIRING_STAGES_VIEW.map((stage) => (
          <CheckboxMenuItem
            checked={selectedStages.includes(stage)}
            key={stage}
            label={`${stage} (${hiringStageCounts[stage] || 0})`}
            onCheckedChange={() => {
              onStageSelect(stage);
            }}
          />
        ))}
      </div>
    </MenuShell>
  );
};
