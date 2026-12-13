import { Mail, X } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { TalentCandidateHistoryJobRow } from "@/components/data-display/talent-candidate-history-job-row";
import { IconButton } from "@/components/primitives/icon-button";
import { useIsCandidateFavorite } from "@/hooks/flow/use-favorites";
import { useOpenFloatingChat } from "@/hooks/session/chat-floating";
import type { TalentPoolCandidate } from "@/types/talent-pool/talent-pool-candidate.types";

export interface CandidateHistoryModalProps {
  candidate: TalentPoolCandidate;
  onClose: () => void;
  onBackdropClick: (e: React.MouseEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onJobApplicationClick: (candidateId: string, jobId: string) => void;
}

export const TalentCandidateHistoryModal: React.FC<
  CandidateHistoryModalProps
> = ({
  candidate,
  onClose,
  onBackdropClick,
  onKeyDown,
  onJobApplicationClick,
}) => {
  const isCandidateFavorite = useIsCandidateFavorite();
  const [contactErrorByKey, setContactErrorByKey] = useState<
    Record<string, string>
  >({});
  const { openFloatingChatWithUser, openingUserId } = useOpenFloatingChat();
  const iFavorited = isCandidateFavorite({ email: candidate.email });

  return (
    <div
      className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-overlay/60 p-4 backdrop-blur-xs"
      onClick={onBackdropClick}
      onKeyDown={onKeyDown}
      role="none"
    >
      <div
        aria-modal="true"
        className="fade-in zoom-in-95 w-full max-w-2xl transform animate-in cursor-default overflow-hidden rounded-2xl border border-border bg-white shadow-2xl"
        role="dialog"
        tabIndex={-1}
      >
        <div className="flex items-start justify-between border-border border-b bg-surface-muted px-6 py-5">
          <div>
            <h3 className="font-bold text-fg text-xl">{candidate.name}</h3>
            {candidate.email?.trim() ? (
              <div className="mt-1 flex items-center gap-1.5 text-fg-muted text-sm">
                <Mail className="h-4 w-4" />
                <span>{candidate.email}</span>
              </div>
            ) : null}
          </div>
          <IconButton label="Close history" onClick={onClose} size="sm">
            <X className="h-5 w-5" />
          </IconButton>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-4">
          <h4 className="mb-4 font-semibold text-fg text-sm uppercase tracking-wider">
            Job Application History ({candidate.appliedJobs.length})
          </h4>
          {candidate.appliedJobs.length === 0 ? (
            <p className="text-fg-muted text-sm">
              No job applications found for this candidate.
            </p>
          ) : (
            <div className="space-y-4">
              {candidate.appliedJobs.map((job) => {
                const ownerLabel = job.jobOwnerLabel || "Self";
                const isSelf = job.isSelf === true || ownerLabel === "Self";
                const rowKey = `${job.jobId}-${job.createdAt}-${job.candidateId || ""}`;
                const ownerUserId = job.jobOwnerUserId;

                return (
                  <TalentCandidateHistoryJobRow
                    contactError={contactErrorByKey[rowKey]}
                    iFavorited={iFavorited}
                    isOpeningChat={Boolean(
                      ownerUserId && openingUserId === ownerUserId
                    )}
                    job={job}
                    key={rowKey}
                    onMessageOwner={
                      ownerUserId
                        ? () => {
                            openFloatingChatWithUser(ownerUserId).then(() => {
                              onClose();
                            });
                          }
                        : undefined
                    }
                    onSelect={() => {
                      if (!isSelf) {
                        setContactErrorByKey((prev) => ({
                          ...prev,
                          [rowKey]: `Please contact ${ownerLabel} to know more about candidate`,
                        }));
                        return;
                      }
                      setContactErrorByKey((prev) => {
                        const next = { ...prev };
                        delete next[rowKey];
                        return next;
                      });
                      if (job.candidateId) {
                        onJobApplicationClick(job.candidateId, job.jobId);
                      }
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
