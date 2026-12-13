import type {
  CandidateData,
  HiringStage,
  ProfileListCandidate,
} from "@/types/candidate-profile";

export interface ModalCandidate {
  candidateData: CandidateData;
  candidateId: string | null;
}

interface ModalNavigation {
  allCandidates: ProfileListCandidate[] | null;
  currentCandidateIndex: number | null;
  globalCandidatePosition?: number;
  totalCount: number | null | undefined;
  onPrevious: () => void;
  onNext: () => void;
}

interface ModalStatus {
  isRefreshing: boolean;
  refreshCompleted: boolean;
  isDownloadingReport: boolean;
}

interface ModalHiring {
  getCurrentStage: () => HiringStage;
  handleStageChange: (newStage: string, reasons?: string[]) => Promise<void>;
  rejectionReasonsMapping: Record<string, string[]>;
}

interface ModalActions {
  handleDownloadReport: () => Promise<void>;
  handleRefreshData: () => Promise<void>;
  onClose: () => void;
}

interface ModalColumn {
  columnCandidateIds?: string[];
  onClientColumnActionComplete?: (params: {
    actedOnCandidateId: string;
    sourceColumnOrderedIds: string[];
  }) => void;
}

export interface CandidateProfileModalProps {
  candidate: ModalCandidate;
  navigation: ModalNavigation;
  status: ModalStatus;
  hiring: ModalHiring;
  actions: ModalActions;
  column: ModalColumn;
}
