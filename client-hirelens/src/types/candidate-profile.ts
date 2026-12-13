export interface ApiResponse {
  statusCode: number;
  data: {
    _id: string;
    jobId: string;
    candidateUserId?: string;
    firstName: string;
    middleName?: string;
    lastName?: string;
    email: string;
    phoneNumber?: string;
    stage: string;
    stageHistory?: string[];
    rejectedReason: string[];
    ranking: string;
    interviewRanking?: string;
    yearsOfExperience: number;
    monthsOfExperience: number;
    cvGrading: {
      profile_details: {
        name?: string;
        email: string;
        contact: string;
        summary: string | string[];
        technical_skill: string[];
      };
      experience: SkillItem[];
      technicalSkills: SkillItem[];
      education: SkillItem[];
      softSkills: SkillItem[];
    };
    userRecordingUrl: string;
    screeningScore: number;
    aiInterviewSummary: number | string;
    aiInterviewDetails: AiInterviewDetails;
    createdAt: string;
    isBulkUploadApplication: boolean;
    appliedViaLink?: boolean;
    screeningQuestions: {
      question: string;
      answer: string;
      type?: string;
      options?: string[];
    }[];
    resume: string;
    attachment?: string;
    uploadedFiles?: UploadedFile[];
    comments: Comment[];
    aiInterviewEnabled?: boolean;
    sourcedFrom?: string;
    isImported?: boolean;
    aiInterviewPending?: boolean;
    aiInterviewPendingLink?: string;
    aiInterviewLink?: string;
    aiInterviewReminderCount?: number;
    aiInterviewReminderLastSentAt?: string;
    /** Fields HR corrected by hand. */
  hrEditedFields?: string[];
  /** Full skills list extracted from the resume (for editing). */
  extractedSkills?: string[];
  resumeParsedData?: {
      resume?: {
        About?: {
          Mobile?: string[];
          Email?: string | null;
          TotalWorkExperience?: {
            years: number;
            month: number;
          };
          TotalInternshipExperience?: {
            years: number;
            month: number;
          };
        };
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
        Weblinks?: {
          LinkedIn?: string | null;
        };
      };
    };
    currentDesignation?: string;
    currentEmployer?: string;
    currentLocation?: string;
    currentSalary?: string;
    expectedSalary?: string;
    technicalSkill?: string[];
    skills?: string[];
    experienceDetails?: string;
    educationalDetails?: string;
    salaryParam?: string;
    appliedJobs?: AppliedJob[];
    applicationNumber?: string;
    actualInterviewEmail?: string;
    company?: string;
    jobTitle?: string;
    rejectReason?: string[];
    AIInterviewSummary?: string;
    AIInterviewDetails?: AiInterviewDetails;
  };
}

export interface ProfileListCandidate {
  _id: string;
  aiInterviewDetails?: { finalScore?: number } | null;
  aiInterviewSummary?: number | string | null;
  rejectReason?: string[];
  applicationNumber?: string;
}

export interface CandidateData {
  _id?: string;
  jobId: string;
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  email: string;
  mobile: string;
  skills: (string | SkillItem)[];
  aiScore: number;
  ranking: string;
  interviewRanking?: string;
  yearsOfExperience: number | string;
  monthsOfExperience?: number;
  summary: string | string[];
  applyOn: string;
  stage: string;
  experience: SkillCategory;
  technical: SkillCategory;
  education: SkillCategory;
  softSkills: SkillCategory;
  screening: ScreeningQuestion[];
  resume: string;
  uploadedFiles?: UploadedFile[];
  comments: Comment[];
  rejectReason: string[];
  aiInterviewDetails: AiInterviewDetails | null;
  userRecordingUrl?: string;
  poster?: string;
  aiInterviewSummary?: number | string;
  isBulkUploadApplication?: boolean;
  applicationNumber?: string;
  aiInterviewEnabled?: boolean;
  aiInterviewPending?: boolean;
  aiInterviewLink?: string;
  company?: string;
  jobTitle?: string;
  candidateUserId?: string;
  jobApplicationId?: string;
  aiInterviewReminderCount?: number;
  aiInterviewReminderLastSentAt?: string;
  formattedEducation?: string;
  formattedExperience?: string;
  linkedInLink?: string;
  salaryParam?: string;
  appliedViaLink?: boolean;
  stageHistory?: string[];
  sourcedFrom?: string;
  isImported?: boolean;
  appliedJobs?: AppliedJob[];
  hrEditedFields?: string[];
  extractedSkills?: string[];
  interviewQuestions?: InterviewQuestions | null;
  resumeParsedData?: {
    resume?: {
      About?: {
        TotalWorkExperience?: {
          years: number;
          month: number;
        };
        TotalInternshipExperience?: {
          years: number;
          month: number;
        };
      };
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
    };
  };
}

import type {
  HIRING_STAGES,
  LEGACY_HIRING_STAGES,
} from "@hirelens/contracts/hiring-stages";

export interface RejectionReasonsMapping {
  [candidateId: string]: string[];
}

export type HiringStage =
  | "Hiring Stages"
  | (typeof HIRING_STAGES)[keyof typeof HIRING_STAGES]
  | (typeof LEGACY_HIRING_STAGES)[keyof typeof LEGACY_HIRING_STAGES];

export interface SkillItem {
  skill?: string;
  name?: string;
  shortFormOfSkill?: string;
  keyword?: string;
  criteria?: string;
  priority?: string;
  /** What the AI found in the resume for this requirement. */
  detailed_evidence?: string;
  /** Parts of the requirement the resume doesn't show. */
  missing_elements?: string[];
  /** Which cvGrading list the item came from (set on the client). */
  category?: "experience" | "technicalSkills" | "education" | "softSkills";
  /** Present when HR changed the AI rating; keeps the AI's original. */
  hr_override?: { original_criteria?: string; by?: string; at?: string };
}

export interface SkillCategory {
  exceeds: SkillItem[];
  meets: SkillItem[];
  notMeet: SkillItem[];
}

export interface ScreeningQuestion {
  question: string;
  answer: string;
  type?: string;
  options?: string[];
}

export interface Comment {
  _id?: string;
  text?: string;
  comment?: string;
  timestamp?: string;
  hrUserName?: string;
  authorType?: "recruiter" | "interviewer";
}

export interface UploadedFile {
  _id?: string;
  name: string;
  url: string;
  contentType: string;
  uploadedAt?: string;
  uploadedByName?: string;
}

export interface ReportCardItem {
  topic?: string;
  score?: number;
  score_str?: string;
  note?: string;
  weight?: number;
  requires_video?: boolean;
}

interface AiInterviewDetails {
  detailedFeedback?: string;
  overallScore?: string;
  reportCard?: ReportCardItem[];
  finalScore?: number;
  detailed_feedback?: string;
  overall_score?: string;
  report_card?: ReportCardItem[];
  final_score?: number;
  evaluation?: {
    overall_score?: string;
    report_card?: ReportCardItem[];
    final_score?: number;
  };
}

interface AppliedJob {
  jobId: string;
  jobTitle: string;
  stage: string;
  jobOwnerLabel?: string;
  ownerFavorited?: boolean;
}


export interface InterviewQuestion {
  requirement: string;
  focus: "verify_strength" | "probe_gap" | "clarify_partial" | string;
  question: string;
  listen_for: string;
}

export interface InterviewQuestions {
  questions: InterviewQuestion[];
  generatedAt?: string;
}
