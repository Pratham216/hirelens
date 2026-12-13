import { useBoolean } from "usehooks-ts";
import { notify } from "@/services/notify";
import {
  isRejectOrQuitStage,
  normalizeStage,
} from "@/utils/filter/counts-stage";
import { useStageMenuReasons } from "./stage-menu-reasons";
import { useStageMenuSubmenus } from "./stage-menu-submenus";
import { useStageMenuReasonSubmits } from "./stage-menu-submits";

export interface SidebarNavItem {
  id: string;
  label: string;
  to: string;
  iconSrc?: string;
  iconComponent?: React.ReactNode;
  altText?: string;
  title?: string;
  whitespaceClass?: string;
}

export interface UseStageMenuHandlersOptions {
  currentStage: string;
  existingReasons: string[];
  onStageChange: (newStage: string, reasons?: string[]) => Promise<void>;
  showToast: boolean;
  disabled: boolean;
}

export function useStageMenuHandlers({
  currentStage,
  existingReasons,
  onStageChange,
  showToast,
  disabled,
}: UseStageMenuHandlersOptions) {
  const stageValue = normalizeStage(currentStage, existingReasons);
  const isStageUpdating = false;
  const { value: isOpen, setValue: setIsOpen } = useBoolean(false);

  const {
    selectedReasons,
    setSelectedReasons,
    displayReasons,
    restoreDraftFromPersisted,
    handleReasonToggle,
  } = useStageMenuReasons({ stageValue, existingReasons });

  const {
    isRejectionSubmenuOpen,
    isResumeRejectSubmenuOpen,
    isCallRejectSubmenuOpen,
    isQuitSubmenuOpen,
    closeAllSubmenus,
    closeSubmenuFns,
    handleRejectionSubmenuOpenChange,
    handleResumeRejectSubmenuOpenChange,
    handleCallRejectSubmenuOpenChange,
    handleQuitSubmenuOpenChange,
  } = useStageMenuSubmenus({
    stageValue,
    existingReasons,
    setSelectedReasons,
    restoreDraftFromPersisted,
  });

  const {
    handleRejectedSubmit,
    handleResumeRejectSubmit,
    handleCallRejectSubmit,
    handleQuitSubmit,
  } = useStageMenuReasonSubmits({
    selectedReasons,
    onStageChange,
    showToast,
    setIsOpen,
    closeSubmenuFns,
  });

  const handleStageChange = async (newStage: string) => {
    // Rejected is a direct HR decision; Quit still needs its reasons submenu.
    if (isRejectOrQuitStage(newStage) && newStage !== "Rejected") {
      return;
    }

    if (isRejectOrQuitStage(stageValue)) {
      setSelectedReasons([]);
    }

    try {
      await onStageChange(newStage, []);
      setIsOpen(false);
      if (showToast) {
        notify.success(`Stage changed to ${newStage}`);
      }
    } catch {
      if (showToast) {
        notify.error("Failed to change stage");
      }
    }
  };

  const handleDropdownOpenChange = (open: boolean) => {
    if (!open) {
      closeAllSubmenus();
      restoreDraftFromPersisted();
      setIsOpen(open);
      return;
    }
    if (disabled || isStageUpdating) {
      return;
    }
    setIsOpen(open);
  };

  return {
    stageValue,
    selectedReasons,
    isStageUpdating,
    isOpen,
    isRejectionSubmenuOpen,
    isResumeRejectSubmenuOpen,
    isCallRejectSubmenuOpen,
    isQuitSubmenuOpen,
    displayReasons,
    setIsOpen,
    handleRejectionSubmenuOpenChange,
    handleResumeRejectSubmenuOpenChange,
    handleCallRejectSubmenuOpenChange,
    handleQuitSubmenuOpenChange,
    handleStageChange,
    handleReasonToggle,
    handleRejectedSubmit,
    handleResumeRejectSubmit,
    handleCallRejectSubmit,
    handleQuitSubmit,
    handleDropdownOpenChange,
  };
}
