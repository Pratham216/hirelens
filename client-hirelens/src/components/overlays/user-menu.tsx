import { getNameInitials } from "@hirelens/shared-utils/name-initials";
import { useState } from "react";
import { useEventListener } from "usehooks-ts";
import { LogoutDialog } from "@/components/overlays/logout-dialog";
import { AvatarButton } from "@/components/primitives/avatar-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/primitives/ui-kit";
import { useAuthActions } from "@/hooks/session/use-auth-session";
import { ChangePasswordDialog } from "../navigation/change-password-dialog";

function resolveDisplayName(
  user: UserMenuProps["user"],
  nameFallback: string
): string {
  return user?.name || user?.username || nameFallback;
}

export function UserMenu({
  user,
  accentColor,
  showDashboard = true,
  onNavigateToDashboard,
  nameFallback = "Guest",
  emailFallback = "Guest@yahhoo.com",
  emptyInitialsFallback = "?",
  closeOnScroll = false,
  redirectAfterLogout = "/",
  onPasswordChanged,
}: UserMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const {
    logoutOpen,
    setLogoutOpen,
    changePasswordOpen,
    setChangePasswordOpen,
    handleLogout,
    handleChangePassword,
  } = useAuthActions({
    redirectAfterLogout,
    onPasswordChanged,
  });

  const displayName = resolveDisplayName(user, nameFallback);
  const initialsSource = user?.name || user?.username;
  const resolvedInitials = getNameInitials(initialsSource);
  const initials =
    resolvedInitials === "?" ? emptyInitialsFallback : resolvedInitials;

  useEventListener("scroll", () => {
    if (menuOpen && closeOnScroll) {
      setMenuOpen(false);
    }
  });

  return (
    <>
      <div className="relative flex justify-between">
        <DropdownMenu onOpenChange={setMenuOpen} open={menuOpen}>
          <DropdownMenuTrigger asChild>
            <AvatarButton accentColor={accentColor} initials={initials} />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-fit"
            sideOffset={8}
            variant="card"
          >
            <div className="mb-2 border-border border-b-2 pb-4">
              <p>{displayName}</p>
              <p className="mt-1 text-fg-muted text-sm">
                {user?.email || emailFallback}
              </p>
            </div>
            {showDashboard && onNavigateToDashboard ? (
              <DropdownMenuItem
                className="whitespace-nowrap"
                onSelect={() => {
                  onNavigateToDashboard();
                }}
              >
                View Dashboard
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              className="whitespace-nowrap"
              onSelect={() => {
                setChangePasswordOpen(true);
              }}
            >
              Change Password
            </DropdownMenuItem>
            <DropdownMenuItem
              className="whitespace-nowrap"
              onSelect={() => {
                setLogoutOpen(true);
              }}
            >
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ChangePasswordDialog
        onClose={() => setChangePasswordOpen(false)}
        onSubmit={handleChangePassword}
        open={changePasswordOpen}
      />
      <LogoutDialog
        onClose={() => setLogoutOpen(false)}
        onLogout={handleLogout}
        open={logoutOpen}
      />
    </>
  );
}

interface UserMenuUser {
  name?: string;
  email?: string;
  username?: string;
}

export interface UserMenuProps {
  user: UserMenuUser | null | undefined;

  accentColor?: string;
  showDashboard?: boolean;
  onNavigateToDashboard?: () => void;
  nameFallback?: string;
  emailFallback?: string;
  emptyInitialsFallback?: string;

  closeOnScroll?: boolean;
  redirectAfterLogout?: string;
  onPasswordChanged?: () => void;
}
