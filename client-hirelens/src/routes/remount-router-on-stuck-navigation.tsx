import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useBrowserPathname } from "@/hooks/nav/use-route-state";

interface RemountRouterOnStuckNavigationProps {
  onRemount: () => void;
}

/** How long the router may lag behind the address bar before it counts as stuck. */
const STUCK_AFTER_MS = 600;

let remountedForPathname = "";

/**
 * React Router applies navigations inside a transition, so the address bar
 * always changes a moment before the router does. Only remount when the two
 * still disagree after STUCK_AFTER_MS, never on an ordinary navigation.
 */
export function RemountRouterOnStuckNavigation({
  onRemount,
}: RemountRouterOnStuckNavigationProps): null {
  const location = useLocation();
  const browserPathname = useBrowserPathname();
  const routerPathname = useRef(location.pathname);
  routerPathname.current = location.pathname;

  useEffect(() => {
    if (!browserPathname || browserPathname === location.pathname) {
      remountedForPathname = "";
      return;
    }

    const timer = window.setTimeout(() => {
      const current = window.location.pathname;
      if (
        current !== routerPathname.current &&
        remountedForPathname !== current
      ) {
        remountedForPathname = current;
        onRemount();
      }
    }, STUCK_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [browserPathname, location.pathname, onRemount]);

  return null;
}
