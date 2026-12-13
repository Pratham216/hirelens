import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";

export interface KanbanBoardProps {
  candidates: Candidate[];
  jobDetails: JobDetails | null;
  handleHiringStageChange: (
    candidateId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  openCandidateProfile: (candidateId: string) => void;
  onClientColumnActionComplete?: (params: {
    actedOnCandidateId: string;
    sourceColumnOrderedIds: string[];
  }) => void;
}

export type HandleHiringStageChange =
  KanbanBoardProps["handleHiringStageChange"];

export type OnClientColumnActionComplete =
  KanbanBoardProps["onClientColumnActionComplete"];
