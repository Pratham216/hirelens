import { PostJobButton } from "@/components/primitives/post-job-button";
import { NotificationBell } from "@/components/feedback/notifications";
import { UserMenu } from "@/components/overlays/user-menu";
import type { useAppBarModel } from "@/hooks/nav/use-app-bar-model";
import { ChatNavButton } from "./chat-nav-button";
import { EmailSentDialog } from "./email-sent-dialog";
import { SubscriptionLimitDialog } from "./subscription-limit-dialog";

export function AppBarRecruiterActions({
  visible,
  userdata,
  nav,
  showDashboard,
  dialogs,
  isOnChatPage,
  onChatNavigate,
}: {
  visible: boolean;
  userdata: ReturnType<typeof useAppBarModel>["userdata"];
  nav: {
    bellNavigate: (href: string) => void;
    postJob: () => void;
    dashboard: () => void;
    signIn: () => void;
  };
  showDashboard: boolean;
  isOnChatPage: boolean;
  onChatNavigate: (to: string) => void;
  dialogs: {
    subOpen: boolean;
    setSubOpen: (open: boolean) => void;
    onPremium: () => void;
    emailOpen: boolean;
    setEmailOpen: (open: boolean) => void;
  };
}) {
  return (
    <>
      <div className="flex items-center justify-end gap-2.5">
        <NotificationBell
          enabled={userdata != null}
          onNavigate={nav.bellNavigate}
        />
        {visible && (
          <span className="hidden md:block">
            <ChatNavButton
              isOnChatPage={isOnChatPage}
              onNavigate={onChatNavigate}
            />
          </span>
        )}

        {visible && (
          <PostJobButton
            aria-label="Post a job"
            onClick={nav.postJob}
            size="sm"
          />
        )}
        <UserMenu
          emptyInitialsFallback="G"
          onNavigateToDashboard={nav.dashboard}
          onPasswordChanged={nav.signIn}
          showDashboard={showDashboard}
          user={userdata}
        />
      </div>

      <SubscriptionLimitDialog
        onClose={() => {
          dialogs.setSubOpen(false);
        }}
        onConnectWithTeam={dialogs.onPremium}
        open={dialogs.subOpen}
      />

      <EmailSentDialog
        onClose={() => {
          dialogs.setEmailOpen(false);
        }}
        open={dialogs.emailOpen}
      />
    </>
  );
}
