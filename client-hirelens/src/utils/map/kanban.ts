import {
  HIRING_STAGES,
  isClientNotShortlistedRejection,
  LEGACY_HIRING_STAGES,
} from "@hirelens/contracts/hiring-stages";

export interface ClientKanbanColumn {
  id: string;
  title: string;
  stages: readonly string[];
  bgColor: string;
  headerColor: string;
  dotColor: string;
  badgeClassName: string;
}

export const CLIENT_KANBAN_COLUMNS: readonly ClientKanbanColumn[] = [
  {
    id: "In Review",
    title: "In Review",
    stages: [HIRING_STAGES.CLIENT_REVIEW, LEGACY_HIRING_STAGES.CLIENT_PIPELINE],
    bgColor: "bg-brand-50/50 border-brand-200",
    headerColor: "text-brand-700 bg-brand-100/80 border-brand-200",
    dotColor: "bg-brand-500",
    badgeClassName: "border-brand-500 bg-brand-500/10 text-brand-500",
  },
  {
    id: "Interview Pipeline",
    title: "Interview Pipeline",
    stages: [HIRING_STAGES.CLIENT_INTERVIEW],
    bgColor: "bg-warning-50/50 border-warning-200",
    headerColor: "text-warning-700 bg-warning-100/80 border-warning-200",
    dotColor: "bg-warning-500",
    badgeClassName: "border-warning-300 bg-warning-50 text-warning-600",
  },
  {
    id: HIRING_STAGES.HIRED,
    title: HIRING_STAGES.HIRED,
    stages: [HIRING_STAGES.HIRED],
    bgColor: "bg-success-50/50 border-success-200",
    headerColor: "text-success-700 bg-success-100/80 border-success-200",
    dotColor: "bg-success-500",
    badgeClassName: "border-success-500 bg-success-500/10 text-success-600",
  },
  {
    id: HIRING_STAGES.OFFER_SENT,
    title: HIRING_STAGES.OFFER_SENT,
    stages: [
      HIRING_STAGES.OFFER_SENT,
      HIRING_STAGES.JOINED,
      HIRING_STAGES.QUIT,
    ],
    bgColor: "bg-info-50/50 border-info-200",
    headerColor: "text-info-700 bg-info-100/80 border-info-200",
    dotColor: "bg-info-500",
    badgeClassName: "border-info-500 bg-info-500/10 text-info-600",
  },
] as const;

export const NOT_SHORTLISTED_COLUMN: ClientKanbanColumn = {
  id: LEGACY_HIRING_STAGES.NOT_SHORTLISTED,
  title: LEGACY_HIRING_STAGES.NOT_SHORTLISTED,
  stages: [HIRING_STAGES.REJECTED],
  bgColor: "bg-danger-50/50 border-danger-200",
  headerColor: "text-danger-600 bg-danger-100/80 border-danger-200",
  dotColor: "bg-danger-500",
  badgeClassName: "border-danger-500 bg-danger-500/10 text-danger-600",
};

export const IN_REVIEW_COLUMN_ID = "In Review";
export const INTERVIEW_PIPELINE_COLUMN_ID = "Interview Pipeline";
export const NOT_SHORTLISTED_FROM_IN_REVIEW_ID = "Not Shortlisted:In Review";
export const NOT_SHORTLISTED_FROM_INTERVIEW_ID =
  "Not Shortlisted:Interview Pipeline";

const CLIENT_KANBAN_VISIBLE_STAGES = [
  ...CLIENT_KANBAN_COLUMNS.flatMap((column) => column.stages),
  HIRING_STAGES.REJECTED,
];

function getHistoryStageName(entry: string): string {
  return entry.includes(":") ? entry.split(":")[0] : entry;
}

export function getNotShortlistedSourceColumnId(
  stageHistory: string[] | undefined
): typeof IN_REVIEW_COLUMN_ID | typeof INTERVIEW_PIPELINE_COLUMN_ID | null {
  if (!stageHistory || stageHistory.length === 0) {
    return null;
  }

  for (let index = stageHistory.length - 1; index >= 0; index -= 1) {
    const stageName = getHistoryStageName(stageHistory[index]);
    if (stageName === HIRING_STAGES.REJECTED) {
      continue;
    }
    if (
      stageName === HIRING_STAGES.CLIENT_REVIEW ||
      stageName === "Client Pipeline"
    ) {
      return IN_REVIEW_COLUMN_ID;
    }
    if (stageName === HIRING_STAGES.CLIENT_INTERVIEW) {
      return INTERVIEW_PIPELINE_COLUMN_ID;
    }
    return null;
  }

  return null;
}

function isClientKanbanVisibleStage(stage: string): boolean {
  return CLIENT_KANBAN_VISIBLE_STAGES.includes(stage);
}

export function isClientKanbanVisibleCandidate(candidate: {
  stage: string;
  rejectReason?: string[];
  stageHistory?: string[];
}): boolean {
  if (candidate.stage !== HIRING_STAGES.REJECTED) {
    return isClientKanbanVisibleStage(candidate.stage);
  }

  return isClientNotShortlistedRejection(candidate.rejectReason);
}

export function filterClientKanbanCandidates<
  T extends {
    stage: string;
    rejectReason?: string[];
    stageHistory?: string[];
  },
>(candidates: T[]): T[] {
  return candidates.filter((candidate) =>
    isClientKanbanVisibleCandidate(candidate)
  );
}

export function getColumnIdForStage(
  stage: string,
  stageHistory?: string[]
): string | null {
  if (stage === HIRING_STAGES.REJECTED) {
    const sourceColumnId = getNotShortlistedSourceColumnId(stageHistory);
    if (sourceColumnId === IN_REVIEW_COLUMN_ID) {
      return NOT_SHORTLISTED_FROM_IN_REVIEW_ID;
    }
    if (sourceColumnId === INTERVIEW_PIPELINE_COLUMN_ID) {
      return NOT_SHORTLISTED_FROM_INTERVIEW_ID;
    }
    return NOT_SHORTLISTED_COLUMN.id;
  }

  const column = CLIENT_KANBAN_COLUMNS.find((item) =>
    item.stages.includes(stage)
  );
  return column?.id ?? null;
}

export function getTargetStageForColumn(columnId: string): string | null {
  if (
    columnId === NOT_SHORTLISTED_COLUMN.id ||
    columnId === NOT_SHORTLISTED_FROM_IN_REVIEW_ID ||
    columnId === NOT_SHORTLISTED_FROM_INTERVIEW_ID
  ) {
    return null;
  }

  if (columnId === IN_REVIEW_COLUMN_ID) {
    return HIRING_STAGES.CLIENT_REVIEW;
  }
  if (columnId === INTERVIEW_PIPELINE_COLUMN_ID) {
    return HIRING_STAGES.CLIENT_INTERVIEW;
  }
  if (columnId === HIRING_STAGES.HIRED) {
    return HIRING_STAGES.HIRED;
  }
  if (columnId === HIRING_STAGES.OFFER_SENT) {
    return HIRING_STAGES.OFFER_SENT;
  }

  const column = CLIENT_KANBAN_COLUMNS.find((item) => item.id === columnId);
  return column?.stages[0] ?? null;
}
