import { cn } from "@hirelens/client-utils/cn";
import { useState } from "react";
import { useEventListener } from "usehooks-ts";
import { Backdrop } from "@/components/primitives/backdrop";
import { USER_ROLES } from "@/constants/user-roles";
import { NAV_PAGE_LOADERS } from "@/hooks/dialog/use-dialog-state";
import { useUserData } from "@/hooks/query/use-user";
import { preloadRoutePage } from "@/routes/load-route-page.util";
import { getSidebarActiveItem } from "@/utils/nav/navigate";
import { useSidebarNavItems } from "../../hooks/dialog/dialog-state-nav";
import { ResponsiveAppBar } from "./responsive-app-bar";
import { SidebarFallbackIcon } from "./sidebar-fallback-icon";

interface SidebarProps {
  activeItem?: string;
  currentPath: string;
  onNavigate: (to: string) => void;
}

const Sidebar = ({
  activeItem: propActiveItem,
  currentPath,
  onNavigate,
}: SidebarProps) => {
  const userQuery = useUserData();

  const activeItem = propActiveItem || getSidebarActiveItem(currentPath);

  const isClient =
    !(userQuery.isPending || userQuery.isError) &&
    userQuery.data.role === USER_ROLES.CLIENT;
  const useNarrowSidebar = !userQuery.isPending && isClient;

  const navItems = useSidebarNavItems({ userRole: userQuery.data?.role });

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  useEventListener("keydown", (e) => {
    if (isMobileNavOpen && e.key === "Escape") {
      setIsMobileNavOpen(false);
    }
  });

  return (
    <>
      <div className="fixed top-0 z-50 w-screen">
        <ResponsiveAppBar
          currentPath={currentPath}
          isMobileNavOpen={isMobileNavOpen}
          onMenuToggle={() => setIsMobileNavOpen((v) => !v)}
          onNavigate={onNavigate}
        />
      </div>
      {isMobileNavOpen ? (
        <Backdrop
          density="subtle"
          label="Close navigation menu"
          onClose={() => setIsMobileNavOpen(false)}
          position="fixed"
        />
      ) : null}
      <div
        className={cn(
          "fixed top-nav left-0 z-40 h-content-nav border-border border-r bg-surface shadow-md transition-transform duration-200",
          useNarrowSidebar ? "w-32" : "w-fit",
          isMobileNavOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        )}
      >
        <nav aria-label="Primary">
          {!userQuery.isPending &&
            navItems.map((item) => {
              const isActive = activeItem === item.id;
              return (
                <a
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative mx-2 my-1 flex flex-col items-center gap-1 rounded-xl px-3 py-3 text-sm transition-colors",
                    isActive
                      ? "font-medium text-fg"
                      : "text-fg-muted hover:bg-surface-muted hover:text-fg"
                  )}
                  href={item.to}
                  key={item.id}
                  onClick={(event) => {
                    const loader = NAV_PAGE_LOADERS[item.id];
                    if (loader) {
                      preloadRoutePage(loader);
                    }
                    setIsMobileNavOpen(false);
                    if (
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey ||
                      event.button !== 0
                    ) {
                      return;
                    }
                    event.preventDefault();
                    onNavigate(item.to);
                  }}
                  onMouseEnter={() => {
                    const loader = NAV_PAGE_LOADERS[item.id];
                    if (loader) {
                      preloadRoutePage(loader);
                    }
                  }}
                  title={item.title}
                >
                  {isActive && (
                    <div
                      className="absolute inset-0 z-0 animate-sidebar-pill-in rounded-xl bg-brand-100"
                      key={item.id}
                    >
                      <span className="absolute top-3 bottom-3 -left-2 w-0.75 rounded-r-full bg-signal-500" />
                    </div>
                  )}
                  {item.iconComponent ? (
                    <span className="relative z-10 block h-6 w-6 shrink-0">
                      {item.iconComponent}
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="relative z-10 block h-6 w-6 shrink-0"
                    >
                      <SidebarFallbackIcon itemId={item.id} />
                    </span>
                  )}
                  <span className={cn("relative z-10", item.whitespaceClass)}>
                    {item.label}
                  </span>
                </a>
              );
            })}
        </nav>
      </div>
    </>
  );
};

export { Sidebar };
