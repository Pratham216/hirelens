import { HIRING_STAGES as HIRING_STAGE_VALUES } from "@hirelens/contracts/hiring-stages";
import { ChevronDown } from "lucide-react";
import { MenuRow } from "@/components/primitives/menu-row";
import { MenuShell } from "@/components/primitives/menu-shell";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import type { StageMenuWidth } from "@/constants/stage-menu.constants";
import {
  HIRING_STAGES,
  STAGE_MENU_WIDTH_CLASS,
} from "@/constants/stage-menu.constants";
import { getStageBadgeClass } from "@/utils/format/stage";
import { useStageMenuHandlers } from "../../hooks/dialog/dialog-state-helpers";
import { RejectionReasonsChips } from "./rejection-reasons-submenu";

interface StageMenuLayout {
  size?: "small" | "medium";
  fullWidth?: boolean;

  width?: StageMenuWidth;
}

export interface StageMenuProps {
  currentStage: string;
  onStageChange: (newStage: string, reasons?: string[]) => Promise<void>;
  existingReasons?: string[];
  disabled?: boolean;
  showToast?: boolean;
  hasRejectedReasons?: boolean;
  layout?: StageMenuLayout;
}

export function StageMenu({
  currentStage,
  onStageChange,
  existingReasons = [],
  disabled = false,
  showToast = true,
  layout: { fullWidth = false, width } = {},
}: StageMenuProps) {
  const {
    stageValue,
    isStageUpdating,
    isOpen,
    displayReasons,
    setIsOpen,
    handleStageChange,
    handleDropdownOpenChange,
  } = useStageMenuHandlers({
    currentStage,
    existingReasons,
    onStageChange,
    showToast,
    disabled,
  });

  const stageToneClass = getStageBadgeClass(stageValue);
  const widthClass = width && !fullWidth ? STAGE_MENU_WIDTH_CLASS[width] : null;

  return (
    <div
      className={
        widthClass
          ? `flex ${widthClass} flex-col gap-2`
          : "flex min-w-0 max-w-full flex-col gap-2"
      }
    >
      <MenuShell
        onOpenChange={handleDropdownOpenChange}
        open={isOpen}
        placement={{ showArrow: true }}
        trigger={
          <SecondaryButton
            aria-expanded={isOpen}
            aria-haspopup="menu"
            className={stageToneClass}
            disabled={disabled || isStageUpdating}
            fullWidth={fullWidth}
            type="button"
          >
            <span className="min-w-0 truncate">
              {stageValue || HIRING_STAGE_VALUES.SOURCED}
            </span>
            <ChevronDown className="ml-1 h-4 w-4 shrink-0" />
          </SecondaryButton>
        }
      >
        {HIRING_STAGES.map((stage) => {
          return (
            <MenuRow
              disabled={isStageUpdating}
              key={stage}
              onSelect={(e) => {
                e.preventDefault();
                setIsOpen(false);
                handleStageChange(stage);
              }}
            >
              {stage}
            </MenuRow>
          );
        })}
      </MenuShell>

      {displayReasons.length > 0 && (
        <RejectionReasonsChips reasons={displayReasons} width={width} />
      )}
    </div>
  );
}
