import {
  HIRING_STAGES as HIRING_STAGE_VALUES,
  QUIT_REASONS,
} from "@hirelens/contracts/hiring-stages";
import type React from "react";
import { CheckboxMenuItem } from "@/components/primitives/checkbox-menu-item";
import { SubmenuRow } from "@/components/primitives/submenu-row";
import { StageDropdownCheckboxItem } from "./stage-dropdown-checkbox-item";

export interface StageQuitSubmenuProps {
  stageFilter: string[];
  count: number;
  stageCounts: Record<string, number>;
  onStageSelect: (stage: string) => void;
}

export const StageQuitSubmenu: React.FC<StageQuitSubmenuProps> = ({
  stageFilter,
  count,
  stageCounts,
  onStageSelect,
}) => (
  <SubmenuRow
    label={
      <StageDropdownCheckboxItem
        checked={stageFilter.includes(HIRING_STAGE_VALUES.QUIT)}
        label={`${HIRING_STAGE_VALUES.QUIT} (${count})`}
        onSelect={() => onStageSelect(HIRING_STAGE_VALUES.QUIT)}
      />
    }
  >
    {QUIT_REASONS.map((reason) => {
      const reasonCount = stageCounts[reason] || 0;
      return (
        <CheckboxMenuItem
          checked={stageFilter.includes(reason)}
          key={reason}
          label={`${reason} (${reasonCount})`}
          onCheckedChange={() => onStageSelect(reason)}
        />
      );
    })}
  </SubmenuRow>
);
