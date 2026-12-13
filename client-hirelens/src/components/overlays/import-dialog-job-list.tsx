import { cn } from "@hirelens/client-utils/cn";
import { Check, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type React from "react";
import type { JobForImport } from "@/types/job-more-details";

interface JobListItemProps {
  job: JobForImport;
  isSelected: boolean;
  onSelect: (jobId: string) => void;
}

export interface JobListProps {
  jobs: JobForImport[];
  selectedJobIds: string[];
  onJobSelect: (jobId: string) => void;
}

const JobListItem: React.FC<JobListItemProps> = ({
  job,
  isSelected,
  onSelect,
}) => (
  <motion.button
    animate={{ opacity: 1, y: 0 }}
    className={cn(
      "group relative mb-2 w-full overflow-hidden rounded-xl border text-left duration-200",
      isSelected
        ? "border-brand-200 bg-brand-50/80 shadow-brand-100/60 shadow-md"
        : "border-border bg-white shadow-sm hover:border-brand-100 hover:shadow-md"
    )}
    exit={{ opacity: 0, y: -4 }}
    initial={{ opacity: 0, y: 6 }}
    key={job._id}
    onClick={() => onSelect(job._id)}
    transition={{ duration: 0.14 }}
    type="button"
    whileHover={{ y: -1 }}
    whileTap={{ scale: 0.99 }}
  >
    {isSelected ? (
      <motion.span
        className="absolute top-2.5 bottom-2.5 left-0 w-0.75 rounded-r-full bg-brand-500"
        layoutId="job-accent"
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 30,
        }}
      />
    ) : null}

    <div className="flex items-center gap-3 px-4 py-3.5">
      <div
        className={cn(
          "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors",
          isSelected
            ? "border-brand-500 bg-brand-500 text-white"
            : "border-border-strong bg-white group-hover:border-border-strong"
        )}
      >
        {isSelected ? (
          <Check
            aria-hidden="true"
            className="h-3 w-3 text-white"
            strokeWidth={3.5}
          />
        ) : null}
      </div>

      <div className="min-w-0 flex-1 pl-1">
        <p
          className={cn(
            "truncate font-medium text-sm leading-snug",
            isSelected ? "text-brand-500" : "text-fg"
          )}
        >
          {job.job_title}
        </p>
        {(() => {
          const dateStr = (() => {
            if (!job.createdAt) {
              return "";
            }
            const d = new Date(job.createdAt);
            const day = String(d.getDate()).padStart(2, "0");
            const month = String(d.getMonth() + 1).padStart(2, "0");
            const year = d.getFullYear();
            return `${day}-${month}-${year}`;
          })();
          const subtitleParts = [
            job.organizationProfileName,
            dateStr,
            job.job_location,
            job.sourcedBy?.name,
          ].filter(Boolean);
          const subtitle = subtitleParts.join(" | ");
          return subtitle ? (
            <p className="mt-0.5 truncate font-normal text-fg-muted text-xs">
              {subtitle}
            </p>
          ) : null;
        })()}
      </div>

      <div
        className={cn(
          "flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-medium text-xs transition-colors",
          isSelected
            ? "bg-brand-100 text-brand-500"
            : "bg-surface-muted text-fg-muted group-hover:bg-brand-50 group-hover:text-brand-500"
        )}
      >
        <Users className="h-3 w-3" />
        <span>{job.candidateCount}</span>
      </div>
    </div>
  </motion.button>
);

export const JobList: React.FC<JobListProps> = ({
  jobs,
  selectedJobIds,
  onJobSelect,
}) => (
  <AnimatePresence initial={false}>
    {jobs.map((job) => (
      <JobListItem
        isSelected={selectedJobIds.includes(job._id)}
        job={job}
        key={job._id}
        onSelect={onJobSelect}
      />
    ))}
  </AnimatePresence>
);
