import { cn } from "@hirelens/client-utils/cn";
import { Mail, Phone, Star } from "lucide-react";
import type React from "react";
import { memo } from "react";
import { CopyableContact } from "@/components/actions/copyable-contact";
import { TalentPoolCandidateAvatar } from "@/components/data-display/talent-pool-candidate-avatar";
import { BrandIcon } from "@/components/primitives/brand-icon";
import { IconButton } from "@/components/primitives/icon-button";
import { OverlayButton } from "@/components/primitives/overlay-button";
import type { TalentPoolCandidateItem } from "@/types/talent-pool/talent-pool-search.types";
import { ensureAbsoluteUrl } from "@/utils/parse/url";

const HISTORY_HIT_CLASS =
  "cursor-pointer border-0 bg-transparent p-0 text-left shadow-none";

export interface TalentPoolCandidateInfoCellProps {
  candidate: TalentPoolCandidateItem;
  onOpenHistory?: () => void;
  onToggleFavorite?: (
    candidate: TalentPoolCandidateItem,
    e: React.MouseEvent
  ) => void;
}

function TalentPoolCandidateInfoCellComponent({
  candidate,
  onOpenHistory,
  onToggleFavorite,
}: TalentPoolCandidateInfoCellProps) {
  const historyLabel = `Open application history for ${candidate.name}`;
  const avatar = (
    <TalentPoolCandidateAvatar
      avatar={candidate.avatar}
      name={candidate.name}
    />
  );

  const contactBlock = (
    <div className="mt-1 flex min-w-0 flex-col items-start gap-0.5">
      {candidate.email ? (
        <CopyableContact icon={Mail} label="Email" value={candidate.email} />
      ) : null}
      {candidate.phoneNumber ? (
        <CopyableContact
          icon={Phone}
          label="Phone number"
          value={candidate.phoneNumber}
        />
      ) : null}
    </div>
  );

  const favoriteControl = onToggleFavorite ? (
    <IconButton
      label={candidate.isFavorite ? "Remove favorite" : "Mark favorite"}
      onClick={(e) => {
        e.stopPropagation();
        onToggleFavorite(candidate, e);
      }}
      size="sm"
    >
      <Star
        className={cn(
          "h-4.5 w-4.5 shrink-0",
          candidate.isFavorite
            ? "fill-brand-200 text-brand-500"
            : "text-brand-500 hover:fill-brand-100"
        )}
      />
    </IconButton>
  ) : null;

  const linkedInControl = candidate.linkedin ? (
    <a
      className="inline-flex shrink-0 text-brand-500 hover:text-brand-700"
      href={ensureAbsoluteUrl(candidate.linkedin)}
      onClick={(e) => e.stopPropagation()}
      rel="noreferrer"
      target="_blank"
      title="LinkedIn Profile"
    >
      <BrandIcon height={13} name="linkedin" width={13} />
    </a>
  ) : null;

  if (!onOpenHistory) {
    return (
      <div className="flex min-w-0 items-start gap-3">
        <div className="relative shrink-0">{avatar}</div>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate font-semibold text-fg text-sm">
              {candidate.name}
            </span>
            {favoriteControl}
            {linkedInControl}
          </div>
          {contactBlock}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-start gap-3">
      <OverlayButton
        className={cn(HISTORY_HIT_CLASS, "shrink-0")}
        label={historyLabel}
        onClick={onOpenHistory}
      >
        {avatar}
      </OverlayButton>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="flex min-w-0 items-center gap-1.5">
          <OverlayButton
            className={cn(
              HISTORY_HIT_CLASS,
              "min-w-0 truncate font-semibold text-fg text-sm hover:text-brand-700"
            )}
            label={historyLabel}
            onClick={onOpenHistory}
          >
            {candidate.name}
          </OverlayButton>
          {favoriteControl}
          {linkedInControl}
        </div>
        {contactBlock}
      </div>
    </div>
  );
}

export const TalentPoolCandidateInfoCell = memo(
  TalentPoolCandidateInfoCellComponent
);
