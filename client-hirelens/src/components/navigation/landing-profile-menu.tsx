import { getUserInitials } from "@hirelens/shared-utils/name-initials";
import { AvatarButton } from "@/components/primitives/avatar-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/primitives/ui-kit";

export interface LandingProfileMenuProps {
  userName?: string;
  userEmail?: string;
  isLoading?: boolean;
  onChangePassword: () => void;
  onLogout: () => void;
  onViewDashboard: () => void;
}

export function LandingProfileMenu({
  userName,
  userEmail,
  isLoading = false,
  onChangePassword,
  onLogout,
  onViewDashboard,
}: LandingProfileMenuProps) {
  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="relative">
        {isLoading ? (
          <span className="block h-10 w-10 rounded-full bg-surface-muted" />
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <AvatarButton initials={getUserInitials(userName)} />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-fit"
              sideOffset={8}
              variant="profile"
            >
              <span className="mb-2 flex flex-row justify-between">
                <div className="border-border-strong border-b-2 pb-4">
                  <p>{userName || "Guest"}</p>
                  <p className="mt-1 text-fg-muted text-sm">
                    {userEmail || "Guest@yahhoo.com"}
                  </p>
                </div>
              </span>
              <DropdownMenuItem
                className="whitespace-nowrap"
                onSelect={() => {
                  onViewDashboard();
                }}
              >
                View Dashboard
              </DropdownMenuItem>
              <DropdownMenuItem
                className="whitespace-nowrap"
                onSelect={() => {
                  onChangePassword();
                }}
              >
                Change Password
              </DropdownMenuItem>
              <DropdownMenuItem
                className="whitespace-nowrap"
                onSelect={() => {
                  onLogout();
                }}
              >
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}
