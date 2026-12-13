import { ArrowLeft } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { Logo } from "@/components/navigation/logo";
import { useMediaQuery } from "usehooks-ts";
import { LogoutDialog } from "@/components/overlays/logout-dialog";
import { useGuardJobCreation } from "@/hooks/nav/job-posting-limit-gate";
import { useUserData } from "@/hooks/query/use-user";
import { useAuth } from "@/hooks/session/use-auth-session";
import { paths } from "@/routes/route-paths";
import { authService } from "@/services/auth-service";
import { notify } from "@/services/notify";
import { LandingJobPostCard } from "../../components/data-display/landing-job-post-card";
import { ChangePasswordDialog } from "../../components/navigation/change-password-dialog";
import { LandingProfileMenu } from "../../components/navigation/landing-profile-menu";
import { useLandingDialogs } from "../../hooks/dialog/use-landing-dialogs";

export default function LandingPage() {
  const handleLogout = () => {
    authService.logout();
  };
  const userQuery = useUserData();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const guardJobCreation = useGuardJobCreation();
  const isSmallScreen = useMediaQuery("(max-width: 849px)");

  const {
    changePasswordPopup,
    setChangePasswordPopup,
    openLogoutPopup,
    setOpenLogoutPopup,
  } = useLandingDialogs();

  if (!isAuthenticated) {
    return <Navigate to={paths.signIn()} />;
  }

  function gotojdupload(): void {
    guardJobCreation(() => {
      navigate(paths.jdUpload());
    });
  }

  const handleCloseChangePasswordPopup = () => {
    setChangePasswordPopup(false);
  };

  const handleCloseLogoutPopup = () => {
    setOpenLogoutPopup(false);
  };

  const handleChangePassword = (passwordData: {
    oldPassword: string;
    password: string;
    cPassword: string;
  }) => {
    const toastId = notify.loading("Changing password...");
    authService
      .changePassword(passwordData)
      .then((message) => {
        notify.dismiss(toastId);
        notify.success(message);
        setChangePasswordPopup(false);
        navigate(paths.signIn());
      })
      .catch((error: unknown) => {
        notify.dismiss(toastId);
        notify.error(
          error instanceof Error ? error.message : "Failed to change password."
        );
      });
  };

  return (
    <div className="fixed top-0 left-0 flex h-screen w-screen items-center justify-center overflow-y-auto bg-linear-to-b from-brand-50 via-white to-white">
      <div className="pointer-events-none absolute -top-40 -left-40 h-120 w-120 rounded-full bg-brand-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 -bottom-40 h-120 w-120 rounded-full bg-info-200/40 blur-3xl" />
      <header className="fixed top-0 left-0 z-20 flex w-full items-center justify-between px-6 py-4">
        <button
          className="flex items-center gap-2.5"
          data-no-grow
          onClick={() => navigate(paths.dashboard())}
          type="button"
        >
          <Logo className="h-9 w-auto" />
          <span className="font-bold text-fg text-xl tracking-tight">
            HireLens
          </span>
        </button>
        <button
          className="mr-14 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-fg-muted text-sm hover:bg-white hover:text-fg"
          onClick={() => navigate(paths.dashboard())}
          type="button"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to dashboard
        </button>
      </header>

      <LandingProfileMenu
        isLoading={userQuery.isPending}
        onChangePassword={() => setChangePasswordPopup(true)}
        onLogout={() => setOpenLogoutPopup(true)}
        onViewDashboard={() => navigate(paths.dashboard())}
        userEmail={userQuery.data?.email}
        userName={userQuery.data?.name}
      />

      <LandingJobPostCard
        firstName={userQuery.data?.name?.trim().split(/\s+/)[0]}
        isSmallScreen={isSmallScreen}
        onPostJob={gotojdupload}
      />

      <ChangePasswordDialog
        onClose={handleCloseChangePasswordPopup}
        onSubmit={handleChangePassword}
        open={changePasswordPopup}
      />

      <LogoutDialog
        onClose={handleCloseLogoutPopup}
        onLogout={handleLogout}
        open={openLogoutPopup}
      />
    </div>
  );
}
