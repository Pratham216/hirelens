import { useAppBarModel } from "@/hooks/nav/use-app-bar-model";
import { AppBarChrome } from "./app-bar-chrome";
import { AppBarRecruiterActions } from "./app-bar-recruiter-actions";

export function ResponsiveAppBar(
  {
    onMenuToggle,
    isMobileNavOpen,
    currentPath,
    onNavigate,
  }: {
    onMenuToggle?: () => void;
    isMobileNavOpen?: boolean;
    currentPath: string;
    onNavigate: (to: string) => void;
  } = { currentPath: "", onNavigate: () => undefined }
) {
  const model = useAppBarModel({ onNavigate });
  const { gate } = model;
  const isOnChatPage = currentPath.startsWith("/chat");

  return (
    <nav
      aria-label="Top bar"
      className="static border-border border-b bg-surface shadow-lg"
    >
      <div className="mx-4 md:max-w-475">
        <div className="flex min-h-nav items-center gap-1 md:gap-2">
          <AppBarChrome
            isMobileNavOpen={isMobileNavOpen}
            onHome={model.nav.goHome}
            onMenuToggle={onMenuToggle}
          />

          <AppBarRecruiterActions
            dialogs={{
              emailOpen: gate.isEmailSent,
              setEmailOpen: gate.setIsEmailSent,
              onPremium: gate.handlePremiumRequest,
              setSubOpen: gate.setIsSubscribedPopupOpen,
              subOpen: gate.isSubscribedPopupOpen,
            }}
            isOnChatPage={isOnChatPage}
            nav={{
              bellNavigate: model.nav.bellNavigate,
              dashboard: model.nav.goHome,
              postJob: gate.handlePostJobClick,
              signIn: model.nav.goSignIn,
            }}
            onChatNavigate={onNavigate}
            showDashboard
            userdata={model.userdata}
            visible={model.showRecruiterActions}
          />
        </div>
      </div>
    </nav>
  );
}
