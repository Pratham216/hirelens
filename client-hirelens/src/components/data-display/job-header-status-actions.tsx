import { LockKeyhole, LockKeyholeOpen } from "lucide-react";
import type { JobDetails } from "@/types/job";

export interface JobHeaderStatusActionsProps {
  jobDetails: JobDetails;
  isDrawerOpen: boolean;
  handleJobStatusChange: (newStatus: string) => Promise<void>;
}

const BASE =
  "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-medium text-sm";

export function JobHeaderStatusActions({
  jobDetails,
  handleJobStatusChange,
}: JobHeaderStatusActionsProps) {
  const { status } = jobDetails;
  return (
    <>
      {status === "active" ? (
        <button
          className={`${BASE} border border-danger-200 bg-white text-danger-600 hover:bg-danger-50`}
          onClick={() => {
            handleJobStatusChange("closed");
          }}
          type="button"
        >
          <LockKeyhole aria-hidden="true" className="h-4 w-4" />
          Close job
        </button>
      ) : null}
      {status === "closed" ? (
        <button
          className={`${BASE} bg-brand-600 text-white shadow-sm hover:bg-brand-700`}
          onClick={() => {
            handleJobStatusChange("active");
          }}
          type="button"
        >
          <LockKeyholeOpen aria-hidden="true" className="h-4 w-4" />
          Reopen job
        </button>
      ) : null}
    </>
  );
}
