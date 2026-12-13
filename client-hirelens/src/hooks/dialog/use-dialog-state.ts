import type { RoutePageFactory } from "@/routes/load-route-page.util";
import {
  loadDashboard,
  loadJobs,
  loadTalentPool,
} from "@/routes/route-page-loaders";

import type { SidebarNavItem } from "./dialog-state-helpers";

export const NAV_PAGE_LOADERS: Record<
  SidebarNavItem["id"],
  RoutePageFactory | undefined
> = {
  dashboard: loadDashboard,
  jobs: loadJobs,
  "talent-pool": loadTalentPool,
};
