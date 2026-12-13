import { Menu } from "lucide-react";
import { Logo } from "@/components/navigation/logo";
import { CardButton } from "@/components/primitives/card-button";
import { IconButton } from "@/components/primitives/icon-button";

export function AppBarChrome({
  onMenuToggle,
  isMobileNavOpen,
  onHome,
}: {
  onMenuToggle?: () => void;
  isMobileNavOpen?: boolean;
  onHome: () => void;
}) {
  return (
    <>
      {onMenuToggle ? (
        <span className="md:hidden">
          <IconButton
            aria-controls="primary-navigation"
            aria-expanded={Boolean(isMobileNavOpen)}
            label={
              isMobileNavOpen ? "Close navigation menu" : "Open navigation menu"
            }
            onClick={onMenuToggle}
          >
            <Menu className="h-6 w-6" />
          </IconButton>
        </span>
      ) : null}
      <CardButton
        aria-label="Go to dashboard home"
        className="flex cursor-pointer items-center border-none bg-transparent p-0"
        onClick={onHome}
      >
        <Logo className="h-8 w-8" />
        <div className="ml-2 flex flex-col">
          <h3 className="font-bold text-fg text-lg tracking-tight">HireLens</h3>
        </div>
      </CardButton>

      <div className="hidden grow md:flex" />
    </>
  );
}
