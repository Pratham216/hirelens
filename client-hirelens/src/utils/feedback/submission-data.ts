import { fetchDraftRowById } from "@/api/jobs/jobs-api";
import { captureError } from "@/services/analytics";
import type { CompanyProfileTab } from "@/types/company-profile";
import type { JobPostingSubmissionData } from "@/types/job";
import type { JobPostingDuplicatePrevention } from "@/utils/validate/checks";

interface ApplySuccessfulSubmissionParams {
  link: string;
  jobId?: string;
  safeProfileIndex: number;
  currentDataSignature: string;
  sourceJdId?: string;
  editMode: boolean;
  editJobId?: string;
  organizationProfiles: CompanyProfileTab[];
  duplicatePrevention: JobPostingDuplicatePrevention;
  setSelectedProfileIndex: (index: number) => void;
  setLinkGenerated: (link: string) => void;
  setLinkPopup: (open: boolean) => void;
  setProfileModalOpen: (open: boolean) => void;
}

export function applySuccessfulSubmission(
  params: ApplySuccessfulSubmissionParams
): {
  linkError: null;
  postedProfileName: string;
} {
  const postedProfileName =
    params.organizationProfiles[
      params.safeProfileIndex
    ]?.organization_name?.trim() ||
    `Company Profile ${params.safeProfileIndex + 1}`;
  params.setSelectedProfileIndex(params.safeProfileIndex);

  params.duplicatePrevention.storeSubmission(
    params.currentDataSignature,
    params.link
  );

  params.setLinkGenerated(params.link);
  params.setLinkPopup(true);
  params.setProfileModalOpen(false);
  return { linkError: null, postedProfileName };
}

export const buildSubmissionData = (params: {
  jdState: unknown;
  criteriaState: unknown;
  jdGrading: unknown;
  safeProfileIndex: number;
  profileId?: string | null;
}): JobPostingSubmissionData => ({
  jdState: params.jdState as Record<string, unknown>,
  criteriaState: params.criteriaState as Record<string, unknown>,
  jdGrading: params.jdGrading as Record<string, unknown>,
  organizationProfileIndex: params.safeProfileIndex,
  organizationProfileId: params.profileId,
});

export async function getJdCompanyName(
  sourceJdId: string
): Promise<string | null> {
  return await fetchDraftRowById(sourceJdId).then(
    (row) => row?.draft?.inputData?.company?.name || null,
    (error) => {
      captureError(error, { message: "Error loading JD company name:" });
      return null;
    }
  );
}
