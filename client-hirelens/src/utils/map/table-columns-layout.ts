import { formatDate } from "@hirelens/shared-utils/date-utils";
import type { Table } from "@tanstack/react-table";
import type { Candidate, TableRow } from "@/types/candidate";
import type { JobDetails } from "@/types/job";
import { getExperienceEducationSummary } from "@/utils/map/experience";
import { buildNameCellData } from "@/utils/map/table-columns";

// Column shares of the table width. Checkbox + number, name, score,
// experience/education, hiring stage. Each set sums to ~100.
const COLUMN_RATIOS_BASE: Record<string, number> = {
  ApplicationNumber: 8,
  Name: 25,
  aiScore: 9,
  aiInterviewScore: 8,
  Experience: 39,
  HiringStage: 19,
};
const COLUMN_RATIOS_BASE_WITH_REJECTED: Record<string, number> = {
  ApplicationNumber: 8,
  Name: 24,
  aiScore: 9,
  aiInterviewScore: 8,
  Experience: 37,
  HiringStage: 22,
};
const COLUMN_RATIOS_DRAWER_OPEN: Record<string, number> = {
  ApplicationNumber: 9,
  Name: 28,
  aiScore: 10,
  aiInterviewScore: 8,
  Experience: 31,
  HiringStage: 22,
};
const COLUMN_RATIOS_DRAWER_OPEN_WITH_REJECTED: Record<string, number> = {
  ApplicationNumber: 9,
  Name: 27,
  aiScore: 10,
  aiInterviewScore: 8,
  Experience: 29,
  HiringStage: 25,
};
// Floors in px so the table fits the page without a horizontal scrollbar
// (they add up to ~780px, well under the content width on a laptop screen).
const COLUMN_MIN_WIDTHS: Record<string, string> = {
  ApplicationNumber: "72px",
  Name: "190px",
  aiScore: "84px",
  aiInterviewScore: "84px",
  Experience: "220px",
  HiringStage: "208px",
};
const COLUMN_MIN_WIDTHS_BASE = COLUMN_MIN_WIDTHS;
const COLUMN_MIN_WIDTHS_BASE_WITH_REJECTED = COLUMN_MIN_WIDTHS;
const COLUMN_MIN_WIDTHS_DRAWER_OPEN = COLUMN_MIN_WIDTHS;
const COLUMN_MIN_WIDTHS_DRAWER_OPEN_WITH_REJECTED = COLUMN_MIN_WIDTHS;
export const getColumnRatios = (
  isDrawerOpen: boolean,
  hasRejectedReasons: boolean
): Record<string, number> => {
  if (isDrawerOpen) {
    return hasRejectedReasons
      ? COLUMN_RATIOS_DRAWER_OPEN_WITH_REJECTED
      : COLUMN_RATIOS_DRAWER_OPEN;
  }
  return hasRejectedReasons
    ? COLUMN_RATIOS_BASE_WITH_REJECTED
    : COLUMN_RATIOS_BASE;
};
export const getColumnMinWidths = (
  isDrawerOpen: boolean,
  hasRejectedReasons: boolean
): Record<string, string> => {
  if (isDrawerOpen) {
    return hasRejectedReasons
      ? COLUMN_MIN_WIDTHS_DRAWER_OPEN_WITH_REJECTED
      : COLUMN_MIN_WIDTHS_DRAWER_OPEN;
  }
  return hasRejectedReasons
    ? COLUMN_MIN_WIDTHS_BASE_WITH_REJECTED
    : COLUMN_MIN_WIDTHS_BASE;
};
export const createTableRows = (
  filteredRows: Candidate[],
  jobDetails: JobDetails | null
): TableRow[] =>
  filteredRows.map((candidate: Candidate) => {
    const row: TableRow = {
      ApplicationNumber: candidate.applicationNumber
        ? Number.parseInt(candidate.applicationNumber, 10)
        : undefined,
      Name: buildNameCellData(candidate, jobDetails),
      DateApplied: formatDate(candidate.createdAt, "longDayFirst"),
      aiScore: candidate.screeningScore,
      needsManualReview: candidate.needsManualReview === true,
      Experience: getExperienceEducationSummary(candidate),
      HiringStage: candidate.stage,
      id: candidate._id,
      isOpened: candidate.isOpened,
    };

    const shouldIncludeAiInterviewScore =
      Boolean(jobDetails?.screeningData?.aiInterviewEnabled) ||
      candidate.aiInterviewSummary !== null;
    if (shouldIncludeAiInterviewScore) {
      row.aiInterviewScore = candidate.aiInterviewSummary as
        | number
        | null
        | undefined;
    }

    return row;
  });
export const isAIInterviewVisible = (
  jobDetails: JobDetails | null
): boolean => {
  return jobDetails?.screeningData?.aiInterviewEnabled === true;
};
export const getColumnWidth = <TData>(
  columnId: string,
  tableInstance: Table<TData>,
  columnRatios: Record<string, number>,
  isAIInterviewColumnVisible: boolean
): string => {
  const visibleColumns = tableInstance
    .getAllColumns()
    .filter((col) => col.getIsVisible());
  const visibleColumnIds = visibleColumns.map((col) => col.id);

  let totalVisibleRatio = 0;
  for (const colId of visibleColumnIds) {
    const ratio = columnRatios[colId];
    if (ratio !== undefined) {
      if (colId === "aiInterviewScore" && !isAIInterviewColumnVisible) {
        continue;
      }
      totalVisibleRatio += ratio;
    }
  }

  if (totalVisibleRatio === 0) {
    return "auto";
  }

  const ratio = columnRatios[columnId];
  if (ratio === undefined) {
    return "auto";
  }

  if (columnId === "aiInterviewScore" && !isAIInterviewColumnVisible) {
    return "0px";
  }

  const percentage = (ratio / totalVisibleRatio) * 100;
  return `${percentage}%`;
};
