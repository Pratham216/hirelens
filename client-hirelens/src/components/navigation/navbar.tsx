import img from "@/assets/hirelens-logo.svg";
import { UserMenu } from "@/components/overlays/user-menu";
import { CardButton } from "@/components/primitives/card-button";
import { useUserData } from "@/hooks/query/use-user";

interface NavbarProps {
  onNavigateToDashboard: () => void;
  onPasswordChanged: () => void;
}

export const Navbar = ({
  onNavigateToDashboard,
  onPasswordChanged,
}: NavbarProps) => {
  const userQuery = useUserData();

  return (
    <div className="fixed top-0 right-0 left-0 z-100 flex h-16 flex-row items-center justify-between border-border border-b bg-white/90 px-4 backdrop-blur sm:px-8">
      <div className="flex flex-row items-center">
        <CardButton
          className="flex cursor-pointer items-center border-none bg-transparent p-0"
          onClick={onNavigateToDashboard}
        >
          <img
            alt="logo"
            className="h-8 w-8"
            height="32"
            src={img}
            width="32"
          />
          <p className="ml-2 font-bold text-fg text-lg tracking-tight">HireLens</p>
        </CardButton>
      </div>
      <div className="relative flex items-center">
        <UserMenu
          closeOnScroll
          emptyInitialsFallback="U"
          onNavigateToDashboard={onNavigateToDashboard}
          onPasswordChanged={onPasswordChanged}
          showDashboard
          user={userQuery.data}
        />
      </div>
    </div>
  );
};
