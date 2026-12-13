import type { Candidate } from "@/types/candidate";

export interface HiringStageColumnData {
  allCandidates: Candidate[];
  onHiringStageChange: (
    candidateUserId: string,
    newStage: string,
    reasons?: string[]
  ) => Promise<void>;
  onRejectionReasonsUpdate: (candidateId: string, reasons: string[]) => void;
  rejectionReasonsMapping: Record<string, string[]>;
}
