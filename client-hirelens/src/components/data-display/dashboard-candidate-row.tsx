import { formatDate } from "@hirelens/shared-utils/date-utils";
import type React from "react";
import type { StageCandidate } from "@/types/dashboard";
import { StageMenu } from "../actions/stage-menu";
import { LinkButton } from "../primitives/link-button";
import { DashboardCandidateNameCell } from "./dashboard-candidate-name-cell";

export interface DashboardCandidateRowProps {
  candidate: StageCandidate;
  onStageChange: (
    candidateId: string,
    jobId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  onRowClick: (candidateId: string) => void;
  onJobClick: (jobId: string) => void;
}

const formatLocation = (location?: string): string => {
  if (!location) {
    return "";
  }
  return location
    .split(",")
    .map((part) => part.trim())
    .join(", ");
};

export const DashboardCandidateRow: React.FC<DashboardCandidateRowProps> = ({
  candidate: c,
  onStageChange,
  onRowClick,
  onJobClick,
}) => {
  return (
    <tr
      className="cursor-pointer border-border border-b hover:bg-surface-muted/50"
      onClick={() => {
        onRowClick(c._id);
      }}
    >
      <DashboardCandidateNameCell candidate={c} />

      <td className="px-6 py-4">
        <LinkButton
          className="line-clamp-2 text-left"
          onClick={(e) => {
            e.stopPropagation();
            onJobClick(c.jobId);
          }}
        >
          {c.jobTitle}
        </LinkButton>
        <div className="mt-1 flex flex-col gap-0.5 text-fg-muted text-xs">
          <div
            className="truncate whitespace-nowrap text-fg-muted"
            title={`${c.organizationProfileName || "HireLens"} | ${c.jobCreatedAt ? formatDate(c.jobCreatedAt, "numeric") : ""}`}
          >
            {c.organizationProfileName || "HireLens"} |{" "}
            {c.jobCreatedAt ? formatDate(c.jobCreatedAt, "numeric") : ""}
          </div>
          {c.jobLocation && (
            <div>
              <span className="font-semibold text-fg-muted">
                Job Location :{" "}
              </span>
              <span className="font-medium text-fg">
                {formatLocation(c.jobLocation)}
              </span>
            </div>
          )}
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle">
        <div
          className="inline-block text-left"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.stopPropagation();
            }
          }}
          role="none"
        >
          <StageMenu
            currentStage={c.stage}
            existingReasons={c.rejectReason}
            layout={{ width: "wide", size: "small" }}
            onStageChange={async (newStage, reasons) => {
              await onStageChange(c._id, c.jobId, newStage, reasons);
            }}
          />
        </div>
      </td>
    </tr>
  );
};
