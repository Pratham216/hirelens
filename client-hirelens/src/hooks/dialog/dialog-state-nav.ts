import {
  Briefcase,
  Home,
  Users,
} from "lucide-react";
import { createElement, useMemo } from "react";
import { USER_ROLES } from "@/constants/user-roles";
import { paths } from "@/routes/route-paths";
import type { SidebarNavItem } from "./dialog-state-helpers";

export interface UseSidebarNavItemsParams {
  userRole: string | undefined;
}

export const useSidebarNavItems = ({
  userRole,
}: UseSidebarNavItemsParams): SidebarNavItem[] =>
  useMemo(() => {
    const items: SidebarNavItem[] = [
      {
        id: "dashboard",
        label: "Dashboard",
        to: paths.dashboard(),
        iconComponent: createElement(Home, { size: 22, strokeWidth: 1.75 }),
        whitespaceClass:
          "whitespace-nowrap text-center",
      },
      {
        id: "jobs",
        label: "Jobs",
        to: paths.jobs(),
        iconComponent: createElement(Briefcase, { size: 22, strokeWidth: 1.75 }),
        whitespaceClass: "whitespace-nowrap",
      },
      {
        id: "talent-pool",
        label: "Talent Pool",
        to: paths.talentPool(),
        iconComponent: createElement(Users, { size: 22, strokeWidth: 1.75 }),
        whitespaceClass: "whitespace-nowrap",
      },
    ];

    if (userRole === USER_ROLES.CLIENT) {
      return items.filter(
        (item) => item.id === "jobs"
      );
    }
    return items;
  }, [userRole]);
