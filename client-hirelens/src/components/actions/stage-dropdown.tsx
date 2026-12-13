import { ChevronDown } from "lucide-react";
import {
  HIRING_STAGES as HIRING_STAGE_VALUES,
  QUIT_REASONS,
} from "@hirelens/contracts/hiring-stages";
import type React from "react";
import { CheckboxMenuItem } from "@/components/primitives/checkbox-menu-item";
import { DropdownTriggerButton } from "@/components/primitives/dropdown-trigger-button";
import { MenuShell } from "@/components/primitives/menu-shell";
import { computeNextStageFilter } from "@/utils/filter/job-match-filters";

import { StageQuitSubmenu } from "./stage-quit-submenu";

export interface StageDropdownProps {
  stages: string[];
  stageFilter: string[];
  onStageChange: (filter: string[]) => void;
  stageCounts: Record<string, number>;
}

export const StageDropdown: React.FC<StageDropdownProps> = ({
  stages,
  stageFilter,
  onStageChange,
  stageCounts,
}) => {
  const filteredStages = stages.filter(
    (s) => !(QUIT_REASONS as readonly string[]).includes(s)
  );
  const allStages = ["All", ...filteredStages];
  const totalCount = Object.values(stageCounts).reduce((a, b) => a + b, 0);

  const handleStageSelect = (stage: string) => {
    onStageChange(computeNextStageFilter(stage, stageFilter));
  };

  return (
    <MenuShell
      trigger={
        <DropdownTriggerButton>
          Hiring Stage
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-fg-muted" />
        </DropdownTriggerButton>
      }
    >
      {allStages.map((stage) => {
        const count = stage === "All" ? totalCount : stageCounts[stage] || 0;

        if (stage === HIRING_STAGE_VALUES.QUIT) {
          return (
            <StageQuitSubmenu
              count={count}
              key={stage}
              onStageSelect={handleStageSelect}
              stageCounts={stageCounts}
              stageFilter={stageFilter}
            />
          );
        }

        return (
          <CheckboxMenuItem
            checked={stageFilter.includes(stage)}
            key={stage}
            label={`${stage} (${count})`}
            onCheckedChange={() => handleStageSelect(stage)}
          />
        );
      })}
    </MenuShell>
  );
};
