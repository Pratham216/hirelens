import { GraduationCap } from "lucide-react";
import { memo } from "react";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";

export interface TalentPoolCandidateExperienceCellProps {
  candidate: TalentPoolCandidateItem;
}

function TalentPoolCandidateExperienceCellComponent({
  candidate,
}: TalentPoolCandidateExperienceCellProps) {
  const years = candidate.totalExperienceMonths
    ? Math.floor(candidate.totalExperienceMonths / 12)
    : 0;
  const months = candidate.totalExperienceMonths
    ? candidate.totalExperienceMonths % 12
    : 0;

  const company = candidate.currentCompany.trim();
  const showCompany = company.length > 0 && company !== "Not mentioned";
  const institute = candidate.educationInstitute.trim();
  const educationLabel = institute
    ? `${candidate.educationDegree} • ${institute}`
    : candidate.educationDegree;

  return (
    <div className="space-y-1">
      <div>
        <span className="font-semibold text-fg text-sm">
          {candidate.currentRole}
        </span>
        {showCompany ? (
          <span className="text-fg-muted text-xs"> at {company}</span>
        ) : null}
      </div>

      {candidate.totalExperienceMonths ? (
        <div className="font-medium text-brand-700 text-xs">
          {years} yrs {months > 0 ? `${months} mos` : ""} total experience
        </div>
      ) : null}

      <div className="flex items-center gap-1 text-fg-muted text-xs">
        <GraduationCap className="h-3.5 w-3.5 shrink-0 text-fg-muted" />
        <span>{educationLabel}</span>
      </div>
    </div>
  );
}

export const TalentPoolCandidateExperienceCell = memo(
  TalentPoolCandidateExperienceCellComponent
);
