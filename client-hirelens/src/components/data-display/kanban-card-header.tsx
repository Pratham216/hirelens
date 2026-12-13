import ScoreGauge from "@/components/data-display/score-gauge";
import { getKanbanStatusBadgeClassName } from "@/utils/format/stage";
import { getKanbanScoreTitle } from "./kanban-candidate-card.helpers";

export interface KanbanCardHeaderProps {
  fullName: string;
  statusBadge?: string;
  stage: unknown;
  genderExperienceLabel: string;
  screeningScore: number | string | null | undefined;
}

export function KanbanCardHeader({
  fullName,
  statusBadge,
  stage,
  genderExperienceLabel,
  screeningScore,
}: KanbanCardHeaderProps) {
  return (
    <>
      <div className="absolute top-2 right-2 z-10 flex flex-col items-end gap-0.5">
        <span
          aria-label={getKanbanScoreTitle(screeningScore)}
          className="block"
          role="img"
          title={getKanbanScoreTitle(screeningScore)}
        >
          <ScoreGauge score={screeningScore} />
        </span>
      </div>

      <div className="flex min-w-0 items-start gap-2 pr-20">
        <div className="min-w-0 flex-1 break-words font-semibold text-fg text-sm transition-colors group-hover:text-brand-600">
          {fullName}
        </div>
        {statusBadge ? (
          <span
            className={getKanbanStatusBadgeClassName(stage)}
            title={statusBadge}
          >
            {statusBadge}
          </span>
        ) : null}
      </div>

      <div className="mt-1 whitespace-nowrap pr-20 font-medium text-fg text-xs">
        {genderExperienceLabel}
      </div>
    </>
  );
}
