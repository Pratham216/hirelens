import type { Candidate } from "@/types/candidate";
import type { JobDetails } from "@/types/job";

export interface ImportCandidatePreview {
  _id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  resumeParsedData: Record<string, unknown>;
  resume: string | null;
}

export interface SkippedCandidatePreview {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
}

export interface JobForImport {
  _id: string;
  job_title: string;
  job_code: string | null;
  status: string;
  candidateCount: number;
  job_location?: string | null;
  organizationProfileName?: string | null;
  createdAt?: string | null;
  sourcedBy?: { userId: string; name: string } | null;
}

export interface ImportSourcingOption {
  userId: string;
  name: string;
  jobCount?: number;
}

export interface JobsForImportResponse {
  jobs: JobForImport[];
  sourcingOptions: ImportSourcingOption[];
}

export interface JobPageResult {
  jobDetails: JobDetails;
  candidates: Candidate[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface JobFacetsResult {
  candidateCounts: Record<string, number>;
  recentCandidateCounts: Record<string, number>;
  facets?: {
    hiringStages: Array<{ _id: string; count: number }>;
    types: Array<{ _id: string; count: number }>;
    locations: Array<{ _id: string; count: number }>;
  };
  filteredFacets?: {
    hiringStages: Array<{ _id: string; count: number }>;
    types: Array<{ _id: string; count: number }>;
  };
}

export type JobDataResult = JobPageResult & JobFacetsResult;
