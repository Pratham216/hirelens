import { cn } from "@hirelens/client-utils/cn";
import { useDismissableMenu } from "@hirelens/client-utils/use-dismissable-menu";
import { Briefcase, Star } from "lucide-react";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import type { CandidateData } from "@/types/candidate-profile";
import { getStageDotClass } from "@/utils/map/job-adapters";

export interface OtherAppliedJobsDropdownProps {
  candidateData: CandidateData;
  isFav: boolean;
}

export function OtherAppliedJobsDropdown({
  candidateData,
  isFav,
}: OtherAppliedJobsDropdownProps) {
  const {
    menuRef: containerRef,
    open: isModalOpen,
    setOpen: setIsModalOpen,
    onKeyDown: handleMenuKeyDown,
  } = useDismissableMenu(false);

  return (
    <div
      className="relative inline-block w-fit"
      onKeyDown={handleMenuKeyDown}
      ref={containerRef}
      role="none"
    >
      <SecondaryButton onClick={() => setIsModalOpen((prev) => !prev)}>
        <Briefcase className="h-4.5 w-4.5 text-fg-muted" />
        <span className="font-semibold text-fg text-sm">
          Other Applied Jobs:
        </span>
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full px-2 py-0.5 font-bold text-xs",
            candidateData?.appliedJobs && candidateData.appliedJobs.length > 0
              ? "bg-info-500/10 text-info-600"
              : "bg-surface-muted text-fg-muted"
          )}
        >
          {candidateData?.appliedJobs?.length || 0}
        </span>
      </SecondaryButton>

      {candidateData?.appliedJobs && candidateData.appliedJobs.length > 0 && (
        <div
          className={cn(
            "absolute left-0 z-50 mt-2 w-80 rounded-xl border border-border bg-white p-4 shadow-xl transition duration-200 ease-out",
            isModalOpen
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          )}
        >
          <div className="mb-2 border-border border-b pb-2">
            <h4 className="font-bold text-fg text-xs uppercase tracking-wider">
              Other Applications
            </h4>
            <p className="mt-0.5 text-fg-muted text-xs">
              Showing previous applications for this candidate
            </p>
          </div>
          <div className="max-h-48 space-y-2.5 overflow-y-auto pr-1">
            {candidateData.appliedJobs.map((job, idx) => (
              <div
                className="flex w-full flex-col rounded-lg border border-transparent p-2 text-left transition-colors hover:border-brand-200 hover:bg-brand-50/30"
                key={job.jobId || idx}
              >
                <span
                  className="block whitespace-normal break-words text-left font-semibold text-fg text-sm"
                  title={job.jobTitle}
                >
                  {job.jobTitle}
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      getStageDotClass(job.stage)
                    )}
                  />
                  <span className="font-medium text-fg-muted text-xs">
                    Stage:{" "}
                    <span className="inline-flex items-center gap-1 text-fg">
                      {job.stage}
                      {job.jobOwnerLabel ? (
                        <>
                          <span>|</span>
                          {(
                            job.jobOwnerLabel === "Self"
                              ? isFav
                              : Boolean(job.ownerFavorited)
                          ) ? (
                            <Star className="h-3 w-3 fill-brand-200 text-brand-500" />
                          ) : null}
                          <span>{job.jobOwnerLabel}</span>
                        </>
                      ) : null}
                    </span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
