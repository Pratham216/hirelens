export interface Range {
  min: string;
  max: string;
}

export interface RightDrawerFilters {
  location: string[];
  gender: string[];
  dateRange: { from: string; to: string };
  noticePeriod?: string[];
  experience?: Range;
  expectedSalary?: Range;
  currentSalary?: Range;
  collegeTier?: string[];
  aiInterviewScore?: { min: string; max: string; pendingOnly?: boolean };
  customFilters?: { question: string; values: string[] }[];
}

export interface AllFilters {
  searchTerm: string;
  locationFilter: string[];
  selectedStages: string[];
  location: string[];
  gender: string[];
  dateRange: { from: string; to: string };
  noticePeriod?: string[];
  experience?: { min: string; max: string };
  expectedSalary?: { min: string; max: string };
  currentSalary?: { min: string; max: string };
  collegeTier?: string[];
  aiInterviewScore?: { min: string; max: string; pendingOnly?: boolean };
  customFilters?: { question: string; values: string[] }[];
  filterVisibility: {
    showNoticePeriodFilter: boolean;
    showExperienceFilter: boolean;
    showExpectedSalaryFilter: boolean;
    showCurrentSalaryFilter: boolean;
    showCollegeTierFilter: boolean;
    showLocationFilter: boolean;
  };
}

export interface Candidate {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName?: string;
  email: string;
  stage: string;
  stageHistory?: string[];
  rejectReason: string[];
  screeningScore: number;
  ranking?: string;
  yearsOfExperience?: number;
  monthsOfExperience?: number;
  gender?: string;
  isBulkUploadApplication: boolean;
  sourcedFrom?: string;
  isImported?: boolean;
  needsManualReview?: boolean;
  createdAt: string;
  updatedAt?: string;
  currentEmployer?: string;
  currentDesignation?: string;
  currentLocation?: string;
  technicalSkill?: string[];
  experienceDetails?: string;
  resumeParsedData?: {
    resume?: {
      WorkExperience?: Array<{
        Company?: string | null;
        Title?: string | null;
        Timeline?: { Start?: string | null; End?: string | null } | null;
      }>;
      Internships?: Array<{
        Company?: string | null;
        Title?: string | null;
        Timeline?: { Start?: string | null; End?: string | null } | null;
      }>;
      Education?: Array<{
        College?: string | null;
        Degree?: string | null;
        Course?: string | null;
        Timeline?: { Start?: string | null; End?: string | null } | null;
      }>;
      About?: {
        TotalWorkExperience?: string | { years?: number; month?: number };
      };
    };
    About?: {
      TotalWorkExperience?: string | { years?: number; month?: number };
    };
  };
  cvGrading?: {
    profileDetails?: {
      college?: string;
      educationDegreeAndFieldName?: string;
      name?: string;
      email?: string;
    };
    profile_details?: {
      college?: string;
      education_degree_and_field_name?: string;
      educationDegreeAndFieldName?: string;
      eduction_degree_and_field_name?: string;
      name?: string;
      email?: string;
      summary?: string[];
    };
    backgroundProcessingCompleted?: boolean;
    backgroundProcessingFailed?: boolean;
    processingSummaryReady?: boolean;
  };
  aiInterviewSummary?: number | string | null;
  aiInterviewDetails?: {
    finalScore?: number;
    detailedFeedback?: string;
    reportCard?: unknown[];
  } | null;
  applicationNumber?: string;
  jobId: string;
  hasInterviewLink?: boolean;
  screeningQuestions?: Array<{
    question: string;
    answer: string | number | string[] | number[];
  }>;
  comments?: Array<{
    _id?: string;
    text?: string;
    comment?: string;
    timestamp?: string;
    hrUserName?: string;
    authorType?: "recruiter" | "interviewer";
  }>;
  interviewRanking?: string;
  isOpened?: boolean;
}

export interface NameCellData {
  displayName: string;
  experienceSummary: string;
  id: string;
  sourceTag: string;
  score: number;
  appliedDate: string;
  email: string;
}

export interface TableRow {
  id: string;
  Name: NameCellData;
  DateApplied: string;
  aiScore: number;
  needsManualReview?: boolean;
  aiInterviewScore?: number | string | null | undefined;
  TechnicalSkills?: string;
  Experience: string;
  HiringStage: string;
  ApplicationNumber?: number;
  isOpened?: boolean;
}

export interface HiringStageCounts {
  [stage: string]: number;
}

export interface PreviewResume {
  url: string;
  name: string;
}
