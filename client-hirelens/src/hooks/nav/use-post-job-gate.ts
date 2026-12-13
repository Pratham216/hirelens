import { useNavigate } from "react-router-dom";
import { USER_ROLES } from "@/constants/user-roles";
import {
  useGuardJobCreation,
  useJobPostingLimitDialog,
} from "@/hooks/nav/job-posting-limit-gate";
import { useUserData } from "@/hooks/query/use-user";
import { paths } from "@/routes/route-paths";
import { navigateWithoutDeferredTransition } from "@/utils/nav/navigate";

export function usePostJobGate() {
  const navigate = useNavigate();
  const userQuery = useUserData();
  const guardJobCreation = useGuardJobCreation();
  const dialog = useJobPostingLimitDialog();

  const showRecruiterActions =
    !(userQuery.isPending || userQuery.isError) &&
    userQuery.data.role !== USER_ROLES.CLIENT;

  const handlePostJobClick = () => {
    guardJobCreation(() => {
      navigateWithoutDeferredTransition(navigate, paths.postJob());
    });
  };

  return {
    userdata: userQuery.data,
    showRecruiterActions,
    isSubscribedPopupOpen: dialog.isLimitDialogOpen,
    setIsSubscribedPopupOpen: dialog.setIsSubscribedPopupOpen,
    isEmailSent: dialog.isEmailSent,
    setIsEmailSent: dialog.setEmailSent,
    handlePostJobClick,
    handlePremiumRequest: dialog.handlePremiumRequest,
    guardJobCreation,
  };
}
