import { formatDate } from "@hirelens/shared-utils/date-utils";
import { Calendar, MessageSquare, Star } from "lucide-react";
import { StageBadge } from "@/components/data-display/status-badge";
import { OptionCardButton } from "@/components/primitives/option-card-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import type { TalentPoolCandidate } from "@/types/talent-pool/talent-pool-candidate.types";

type AppliedJob = TalentPoolCandidate["appliedJobs"][number];

export interface TalentCandidateHistoryJobRowProps {
  job: AppliedJob;
  iFavorited: boolean;
  contactError?: string;
  isOpeningChat: boolean;
  onSelect: () => void;
  onMessageOwner?: () => void;
}

export function TalentCandidateHistoryJobRow({
  job,
  iFavorited,
  contactError,
  isOpeningChat,
  onSelect,
  onMessageOwner,
}: TalentCandidateHistoryJobRowProps) {
  const ownerLabel = job.jobOwnerLabel || "Self";
  const showOwnerStar =
    job.isSelf === true || ownerLabel === "Self"
      ? iFavorited
      : Boolean(job.ownerFavorited);

  return (
    <div className="rounded-xl border border-border bg-surface-muted/50 transition duration-200 hover:border-brand-300 hover:bg-brand-50/20 hover:shadow-xs">
      <OptionCardButton
        className={[
          "flex w-full cursor-pointer flex-col justify-between gap-4 p-4 text-left sm:flex-row sm:items-center",
          contactError ? "pb-2" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={onSelect}
        type="button"
      >
        <div className="min-w-0 flex-1 text-left">
          <h5 className="text-left font-semibold text-base text-fg">
            {job.jobTitle}
          </h5>
          <span className="mt-1 flex items-center gap-1.5 text-left font-medium text-fg-muted text-xs">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            Applied on: {formatDate(job.createdAt)} |{" "}
            {showOwnerStar ? (
              <Star className="h-3 w-3 shrink-0 fill-brand-200 text-brand-600" />
            ) : null}
            {ownerLabel}
          </span>
        </div>
        <div className="flex items-center gap-3.5">
          <StageBadge stage={job.stage} />
        </div>
      </OptionCardButton>
      {contactError ? (
        <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
          <p className="font-medium text-danger-600 text-xs">{contactError}</p>
          {onMessageOwner ? (
            <SecondaryButton
              aria-label={`Message ${ownerLabel}`}
              disabled={isOpeningChat}
              onClick={onMessageOwner}
              title={`Message ${ownerLabel}`}
              tone="brand-outline"
              type="button"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Message
            </SecondaryButton>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
