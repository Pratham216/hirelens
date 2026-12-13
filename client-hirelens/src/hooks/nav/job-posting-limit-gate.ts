import { useCallback } from "react";
import { create } from "zustand";
import { useUserData } from "@/hooks/query/use-user";
import { authService } from "@/services/auth-service";

export const FREE_JOB_POSTING_LIMIT = 3;

export function isJobPostingLimitReached(
  user:
    | {
        isSubscribed?: boolean;
        jdsUploaded?: number;
      }
    | null
    | undefined
): boolean {
  return Boolean(
    user &&
      !user.isSubscribed &&
      typeof user.jdsUploaded === "number" &&
      user.jdsUploaded >= FREE_JOB_POSTING_LIMIT
  );
}

interface JobPostingLimitUiStore {
  isLimitDialogOpen: boolean;
  isEmailSent: boolean;
  openLimitDialog: () => void;
  closeLimitDialog: () => void;
  setEmailSent: (open: boolean) => void;
}

const useJobPostingLimitUiStore = create<JobPostingLimitUiStore>((set) => ({
  isLimitDialogOpen: false,
  isEmailSent: false,
  openLimitDialog: () => set({ isLimitDialogOpen: true, isEmailSent: false }),
  closeLimitDialog: () => set({ isLimitDialogOpen: false }),
  setEmailSent: (open) => set({ isEmailSent: open }),
}));

export function useGuardJobCreation() {
  const userQuery = useUserData();
  const openLimitDialog = useJobPostingLimitUiStore((s) => s.openLimitDialog);

  return useCallback(
    (action: () => void): boolean => {
      if (isJobPostingLimitReached(userQuery.data)) {
        openLimitDialog();
        return false;
      }
      action();
      return true;
    },
    [openLimitDialog, userQuery.data]
  );
}

export function useJobPostingLimitDialog() {
  const isLimitDialogOpen = useJobPostingLimitUiStore(
    (s) => s.isLimitDialogOpen
  );
  const isEmailSent = useJobPostingLimitUiStore((s) => s.isEmailSent);
  const openLimitDialog = useJobPostingLimitUiStore((s) => s.openLimitDialog);
  const closeLimitDialog = useJobPostingLimitUiStore((s) => s.closeLimitDialog);
  const setEmailSent = useJobPostingLimitUiStore((s) => s.setEmailSent);

  const handlePremiumRequest = useCallback(() => {
    authService.submitPremiumRequest().then((sent) => {
      if (sent) {
        setEmailSent(true);
      }
    });
  }, [setEmailSent]);

  return {
    isLimitDialogOpen,
    isEmailSent,
    openLimitDialog,
    closeLimitDialog,
    setEmailSent,
    handlePremiumRequest,
    setIsSubscribedPopupOpen: (open: boolean) => {
      if (open) {
        openLimitDialog();
      } else {
        closeLimitDialog();
      }
    },
  };
}
