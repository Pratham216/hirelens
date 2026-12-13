import { captureError } from "@/services/analytics";
import type { CompanyProfileTab } from "@/types/company-profile";
import type {
  JobDetails,
  JobPostingSubmissionData,
  UploadCvResponses,
  UploadProgress,
} from "@/types/job";

type SetStateAction<S> = S | ((prev: S) => S);

interface FailedResumeEntryLike {
  file: File;
  error: string;
}

interface FailedResumesPayloadLike {
  entries: FailedResumeEntryLike[];
}

export interface FailedResumesStorage {
  getFailedResumes: (jobId: string) => Promise<FailedResumesPayloadLike | null>;
  clearFailedResumes: (jobId: string) => Promise<void>;
  saveFailedResumes: (payload: {
    jobId: string;
    jobTitle: string;
    entries: FailedResumeEntryLike[];
    timestamp: number;
  }) => Promise<void>;
}

export function findProfileIndexByName(
  profiles: CompanyProfileTab[],
  name: string
): number {
  return profiles.findIndex(
    (p) =>
      p.organization_name?.trim().toLowerCase() === name.trim().toLowerCase()
  );
}

export function getDuplicateProfileIndex(
  duplicateJobData: JobDetails | null | undefined,
  organizationProfiles: CompanyProfileTab[]
): number | null {
  if (!duplicateJobData) {
    return null;
  }
  if (
    typeof duplicateJobData.organizationProfileId === "string" &&
    duplicateJobData.organizationProfileId
  ) {
    const matched = organizationProfiles.findIndex(
      (profile) => profile.profileId === duplicateJobData.organizationProfileId
    );
    if (matched >= 0) {
      return matched;
    }
  }
  const index = duplicateJobData.organizationProfileIndex;
  if (
    typeof index === "number" &&
    index >= 0 &&
    index < organizationProfiles.length
  ) {
    return index;
  }
  const companyName = duplicateJobData.organizationProfileName;
  if (companyName) {
    const matched = findProfileIndexByName(organizationProfiles, companyName);
    if (matched !== -1) {
      return matched;
    }
  }
  return null;
}

function resolveEditProfileIndex(
  profiles: CompanyProfileTab[],
  profileId?: string | null,
  profileIndex?: number,
  profileName?: string | null
): number | null {
  if (profileId) {
    const matches = profiles.filter(
      (profile) => profile.profileId === profileId
    );
    if (matches.length === 1) {
      return profiles.indexOf(matches[0]);
    }
  }
  if (
    typeof profileIndex === "number" &&
    profileIndex >= 0 &&
    profileIndex < profiles.length
  ) {
    return profileIndex;
  }
  if (profileName) {
    const matched = findProfileIndexByName(profiles, profileName);
    if (matched !== -1) {
      return matched;
    }
  }
  return null;
}

export function resolveFinalPreviewProfileIndex(input: {
  editMode: boolean;
  editJobOrganizationProfileIndex?: number;
  editJobOrganizationProfileId?: string | null;
  editJobOrganizationProfileName?: string | null;
  comingFromDuplicateJob: boolean;
  duplicateJobData?: JobDetails;
  organizationProfiles: CompanyProfileTab[];
}): number | null {
  const profiles = input.organizationProfiles;
  if (profiles.length === 0) {
    return null;
  }
  if (input.editMode) {
    return resolveEditProfileIndex(
      profiles,
      input.editJobOrganizationProfileId,
      input.editJobOrganizationProfileIndex,
      input.editJobOrganizationProfileName
    );
  }
  if (input.comingFromDuplicateJob) {
    return getDuplicateProfileIndex(input.duplicateJobData, profiles);
  }
  return null;
}

export const getSafeProfileIndex = (
  profileIndex: number,
  organizationProfiles: CompanyProfileTab[]
): number =>
  profileIndex >= 0 && profileIndex < organizationProfiles.length
    ? profileIndex
    : 0;

export function createDataSignature(data: JobPostingSubmissionData): string {
  const signatureData = {
    jobTitle: data.jdState?.jobTitle,
    jdHtml: data.jdState?.jdHtml,
    minExperience: data.jdState?.minExperience,
    maxExperience: data.jdState?.maxExperience,
    minSalary: data.jdState?.minSalary,
    maxSalary: data.jdState?.maxSalary,
    locations: JSON.stringify(data.jdState?.selectedLocations || []),
    jobTypes: JSON.stringify(data.jdState?.selectedTypes || []),
    shouldSalaryVisible: data.jdState?.shouldSalaryVisible,
    criteriaState: JSON.stringify(data.criteriaState),
    jdGrading: JSON.stringify(data.jdGrading),
    organizationProfileIndex: data.organizationProfileIndex ?? 0,
    organizationProfileId: data.organizationProfileId ?? null,
  };
  return JSON.stringify(signatureData);
}

export class JobPostingDuplicatePrevention {
  private lastSubmittedDataSignature = "";
  private lastGeneratedLink = "";

  hasDataChanged(currentDataSignature: string): boolean {
    return this.lastSubmittedDataSignature !== currentDataSignature;
  }

  getExistingLinkIfUnchanged(currentDataSignature: string): string | null {
    if (
      this.lastSubmittedDataSignature === currentDataSignature &&
      this.lastGeneratedLink
    ) {
      return this.lastGeneratedLink;
    }
    return null;
  }

  storeSubmission(dataSignature: string, link: string): void {
    this.lastSubmittedDataSignature = dataSignature;
    this.lastGeneratedLink = link;
  }

  reset(): void {
    this.lastSubmittedDataSignature = "";
    this.lastGeneratedLink = "";
  }
}

export async function restoreFailedResumesForRetry(
  jobId: string,
  setUploadedResumes: (files: File[]) => void,
  setUploadProgress: (progress: SetStateAction<UploadProgress>) => void,
  setUploadCvResponses: (responses: SetStateAction<UploadCvResponses>) => void,
  setIsSuccess: (success: boolean) => void,
  onClearRetryParam?: () => void,
  storage?: Pick<
    FailedResumesStorage,
    "getFailedResumes" | "clearFailedResumes"
  >
): Promise<string | null> {
  if (!storage) {
    return "Failed to restore resumes for retry.";
  }
  return await storage.getFailedResumes(jobId).then(
    async (payload) => {
      if (!payload || payload.entries.length === 0) {
        onClearRetryParam?.();
        return "Could not find failed resumes to retry. Please upload them again.";
      }

      const files: File[] = [];
      const initialResponses: UploadCvResponses = {};

      for (const entry of payload.entries) {
        files.push(entry.file);
        initialResponses[entry.file.name] = {
          success: false,
          error: entry.error || "Resume parsing failed",
        };
      }

      setUploadedResumes(files);

      await storage.clearFailedResumes(jobId).catch((err) =>
        captureError(err, {
          message: "Failed to clear IndexedDB after restore",
        })
      );

      onClearRetryParam?.();

      const initialProgress: UploadProgress = {};
      for (const file of files) {
        initialProgress[file.name] = 0;
      }
      setUploadProgress(initialProgress);

      setUploadCvResponses(initialResponses);
      if (Object.keys(initialResponses).length > 0) {
        setIsSuccess(false);
      }
      return null;
    },
    () => "Failed to restore resumes for retry."
  );
}

export async function saveFailedResumesForRetry(params: {
  jobId: string;
  jobTitle: string;
  candidates: File[];
  uploadCvResponses: UploadCvResponses;
  storage: Pick<FailedResumesStorage, "saveFailedResumes">;
}) {
  const { jobId, jobTitle, candidates, uploadCvResponses, storage } = params;
  if (candidates.length === 0) {
    return;
  }

  const entries: FailedResumeEntryLike[] = candidates.map((file) => ({
    file,
    error: uploadCvResponses[file.name]?.error || "Resume parsing failed",
  }));

  await storage
    .saveFailedResumes({
      jobId,
      jobTitle,
      entries,
      timestamp: Date.now(),
    })
    .then(
      () => undefined,
      (error) => {
        captureError(error, {
          message: "Failed to store failed resumes in IndexedDB:",
        });
      }
    );
}
