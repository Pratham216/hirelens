import { cn } from "@hirelens/client-utils/cn";
import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import type React from "react";
import { useCallback, useMemo } from "react";
import {
  BadgeCheck,
  CalendarClock,
  type LucideIcon,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/primitives/motion-reveal";
import { CardButton } from "@/components/primitives/card-button";
import { getStageTextClass } from "@/utils/format/stage";
import type { AllFilters, Candidate } from "@/types/candidate";
import {
  countRecentStageStats,
  countStageStats,
  extractStatsFromFacets,
} from "@/utils/filter/counts-stage";

interface StatsCardsProps {
  allCandidates: Candidate[];
  applyFilters: (newFilters: Partial<AllFilters>) => void;
  selectedStages: string[];
  filteredHiringStageCounts?: Record<string, number>;
  filteredCandidates?: Candidate[];
  isDrawerOpen?: boolean;
}

function StatsCardButton({
  onClick,
  isDrawerOpen = false,
  children,
}: {
  onClick: () => void;
  isDrawerOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <CardButton
      className={cn(
        "relative flex flex-1 cursor-pointer flex-col items-stretch border-none bg-transparent p-0 text-left",
        isDrawerOpen ? "z-10" : "z-auto"
      )}
      onClick={onClick}
    >
      {children}
    </CardButton>
  );
}

function StageStatTile({
  Icon,
  title,
  value,
  last7,
  isActive,
  accent,
}: {
  Icon: LucideIcon;
  title: string;
  value: number;
  last7: number;
  isActive: boolean;
  accent: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 rounded-xl border bg-white px-4 py-3.5 transition-colors hover:border-border-strong",
        isActive ? "border-brand-500 ring-2 ring-brand-100" : "border-border"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-medium text-fg-muted text-sm">
          <Icon aria-hidden="true" className={cn("h-4 w-4", accent)} />
          {title}
        </span>
        {last7 > 0 ? (
          <span className="rounded-full bg-surface-muted px-2 py-0.5 text-fg-muted text-xs">
            +{last7} this week
          </span>
        ) : null}
      </div>
      <p className="font-semibold text-2xl text-fg leading-none">{value}</p>
    </div>
  );
}

const StatsCards: React.FC<StatsCardsProps> = ({
  allCandidates,
  applyFilters,
  selectedStages,
  filteredHiringStageCounts,
  filteredCandidates,
  isDrawerOpen = false,
}) => {
  const stats = useMemo(() => {
    if (filteredHiringStageCounts) {
      return extractStatsFromFacets(filteredHiringStageCounts);
    }
    const candidatesToUse =
      filteredCandidates && filteredCandidates.length > 0
        ? filteredCandidates
        : allCandidates;
    return countStageStats(candidatesToUse);
  }, [allCandidates, filteredHiringStageCounts, filteredCandidates]);

  const last7DaysStats = useMemo(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const candidatesToUse = filteredCandidates || allCandidates;
    return countRecentStageStats(candidatesToUse, sevenDaysAgo);
  }, [allCandidates, filteredCandidates]);

  const handleStageClick = useCallback(
    (stage: string) => {
      const newSelectedStages = selectedStages.includes(stage)
        ? selectedStages.filter((s) => s !== stage)
        : [...selectedStages, stage];
      applyFilters({ selectedStages: newSelectedStages });
    },
    [selectedStages, applyFilters]
  );

  const zIndexClass = isDrawerOpen ? "z-10" : "z-auto";

  const stageCards = [
    { key: HIRING_STAGES.SOURCED, Icon: Users, value: stats.sourced, last7: last7DaysStats.last7Sourced },
    { key: HIRING_STAGES.SHORTLISTED, Icon: UserCheck, value: stats.shortlisted, last7: last7DaysStats.last7Shortlisted },
    { key: HIRING_STAGES.INTERVIEW, Icon: CalendarClock, value: stats.interview, last7: last7DaysStats.last7Interview },
    { key: HIRING_STAGES.HIRED, Icon: BadgeCheck, value: stats.hired, last7: last7DaysStats.last7Hired },
    { key: HIRING_STAGES.REJECTED, Icon: UserX, value: stats.rejected, last7: last7DaysStats.last7Rejected },
  ].map((card) => ({
    ...card,
    accent: getStageTextClass(card.key),
    value: card.value || 0,
    isActive: selectedStages.includes(card.key),
    onClick: () => handleStageClick(card.key),
  }));

  return (
    <RevealGroup
      className={cn(
        "relative mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5",
        zIndexClass
      )}
    >
      {stageCards.map((card) => (
        <RevealItem className="flex" key={card.key}>
        <StatsCardButton
          isDrawerOpen={isDrawerOpen}
          onClick={card.onClick}
        >
          <StageStatTile
            Icon={card.Icon}
            isActive={card.isActive}
            accent={card.accent}
            last7={card.last7}
            title={card.key}
            value={card.value}
          />
        </StatsCardButton>
        </RevealItem>
      ))}
    </RevealGroup>
  );
};

export { StatsCards };
