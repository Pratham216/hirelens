import { flushSync } from "react-dom";
import type { NavigateFunction, To } from "react-router-dom";
import { paths } from "@/routes/route-paths";

export function getSidebarActiveItem(pathname: string): string {
  if (pathname.startsWith(paths.dashboard())) {
    return "dashboard";
  }
  if (pathname.startsWith(paths.jobs())) {
    return "jobs";
  }
  if (pathname.startsWith(paths.talentPool())) {
    return "talent-pool";
  }
  if (pathname.startsWith(paths.skillBasedJd())) {
    return "skill-based-jd";
  }
  return "";
}

export function navigateWithoutDeferredTransition(
  navigate: NavigateFunction,
  to: To
): void {
  flushSync(() => {
    navigate(to, { flushSync: true });
  });
}

