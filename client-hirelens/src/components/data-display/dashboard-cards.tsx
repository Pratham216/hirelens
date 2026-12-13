import { cn } from "@hirelens/client-utils/cn";
import {
  Briefcase,
  BriefcaseBusiness,
  type LucideIcon,
  UserCheck,
  Users,
} from "lucide-react";
import type React from "react";
import { RevealGroup, RevealItem } from "@/components/primitives/motion-reveal";
import type { DashboardData } from "@/types/dashboard";

export interface DashboardCardsProps {
  dashboardData: DashboardData | null;
  onCardClick: (filter: string) => void;
}

interface StatTile {
  title: string;
  value: number;
  last7: number;
  filter: string;
  Icon: LucideIcon;
  iconClass: string;
}

export const DashboardCards: React.FC<DashboardCardsProps> = ({
  dashboardData,
  onCardClick,
}) => {
  if (!dashboardData) {
    return null;
  }
  const tiles: StatTile[] = [
    {
      title: "Total jobs",
      value: dashboardData.jobCount,
      last7: dashboardData.jobCountLast7Days,
      filter: "All Jobs",
      Icon: Briefcase,
      iconClass: "bg-info-50 text-info-600",
    },
    {
      title: "Active jobs",
      value: dashboardData.activeJobs,
      last7: dashboardData.activeJobCountLast7Days,
      filter: "Active Jobs",
      Icon: BriefcaseBusiness,
      iconClass: "bg-success-50 text-success-600",
    },
    {
      title: "Talent Pool",
      value: dashboardData.talentPoolCount,
      last7: dashboardData.talentPoolLast7Days,
      filter: "Talent Pool",
      Icon: Users,
      iconClass: "bg-signal-50 text-signal-600",
    },
    {
      title: "Shortlisted",
      value: dashboardData.shortlistedCount,
      last7: dashboardData.shortlistedLast7Days,
      filter: "Shortlisted",
      Icon: UserCheck,
      iconClass: "bg-brand-50 text-brand-600",
    },
  ];

  return (
    <RevealGroup className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {tiles.map(({ title, value, last7, filter, Icon, iconClass }) => (
        <RevealItem className="h-full" key={filter}>
        <button
          className="group flex h-full w-full cursor-pointer items-center gap-4 rounded-2xl border border-border bg-white p-5 text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-500"
          onClick={() => onCardClick(filter)}
          type="button"
        >
          <span
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
              iconClass
            )}
          >
            <Icon aria-hidden="true" className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-fg-muted text-sm">
              {title}
            </span>
            <span className="block font-semibold text-3xl text-fg leading-tight">
              {value}
            </span>
          </span>
          <span
            className={cn(
              "self-start whitespace-nowrap rounded-full px-2 py-0.5 font-medium text-xs",
              last7 > 0
                ? "bg-success-50 text-success-700"
                : "bg-surface-muted text-fg-muted"
            )}
            title="Added in the last 7 days"
          >
            +{last7} this week
          </span>
        </button>
        </RevealItem>
      ))}
    </RevealGroup>
  );
};
