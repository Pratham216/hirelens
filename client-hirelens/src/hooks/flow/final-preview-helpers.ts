import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { queryKeys } from "@/api/query-keys";
import { submitJobPosting } from "@/services/job-posting-submission/job-posting-submission.service";
import { notify } from "@/services/notify";
import type { CompanyProfileTab } from "@/types/company-profile";
import type { JobDetailData } from "@/types/dashboard";
import {
  createDataSignature,
  getSafeProfileIndex,
  JobPostingDuplicatePrevention,
} from "@/utils/validate/checks";
import {
  applySuccessfulSubmission,
  buildSubmissionData,
} from "../../utils/feedback/submission-data";

export interface UseFinalPreviewSubmissionParams {
  editMode: boolean;
  editJobId?: string;
  sourceJdId?: string;
  organizationProfiles: CompanyProfileTab[];
  setSelectedProfileIndex: (index: number) => void;
  criteriaState: unknown;
  jdState: unknown;
  jdGrading: unknown;
  isDuplicate?: boolean;
}

export function useFinalPreviewSubmission({
  editMode,
  editJobId,
  sourceJdId,
  organizationProfiles,
  setSelectedProfileIndex,
  criteriaState,
  jdState,
  jdGrading,
  isDuplicate = false,
}: UseFinalPreviewSubmissionParams) {
  const [linkGenerated, setLinkGenerated] = useState("");
  const [linkPopup, setLinkPopup] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const duplicatePreventionRef = useRef<JobPostingDuplicatePrevention | null>(
    null
  );
  if (duplicatePreventionRef.current === null) {
    duplicatePreventionRef.current = new JobPostingDuplicatePrevention();
  }
  const duplicatePrevention = duplicatePreventionRef.current;
  const queryClient = useQueryClient();

  async function handleNextSubmit(profileIndex: number) {
    if (profileIndex < 0 || profileIndex >= organizationProfiles.length) {
      notify.error("Select a valid company profile before continuing.");
      return;
    }
    setIsPosting(true);
    const safeProfileIndex = getSafeProfileIndex(
      profileIndex,
      organizationProfiles
    );
    const submissionData = buildSubmissionData({
      jdState,
      criteriaState,
      jdGrading,
      safeProfileIndex,
      profileId: organizationProfiles[safeProfileIndex]?.profileId,
    });

    const currentDataSignature = createDataSignature(submissionData);
    const existingLink =
      duplicatePrevention.getExistingLinkIfUnchanged(currentDataSignature);

    if (existingLink) {
      setLinkGenerated(existingLink);
      setLinkPopup(true);
      setIsPosting(false);
      return;
    }

    const result = await submitJobPosting(
      submissionData,
      editMode ? editJobId : undefined,
      editMode ? undefined : sourceJdId,
      { isDuplicate: !editMode && isDuplicate }
    );

    if (result.success && result.link) {
      await applySuccessfulSubmissionResult({
        result: { link: result.link, jobId: result.jobId },
        safeProfileIndex,
        currentDataSignature,
      });
    } else if (result.error) {
      notify.error(result.error);
    }
    setIsPosting(false);
  }

  async function applySuccessfulSubmissionResult({
    result,
    safeProfileIndex,
    currentDataSignature,
  }: {
    result: { link: string; jobId: string | undefined };
    safeProfileIndex: number;
    currentDataSignature: string;
  }) {
    const { linkError, postedProfileName } = await applySuccessfulSubmission({
      link: result.link,
      jobId: result.jobId,
      safeProfileIndex,
      currentDataSignature,
      sourceJdId,
      editMode,
      editJobId,
      organizationProfiles,
      duplicatePrevention,
      setSelectedProfileIndex,
      setLinkGenerated,
      setLinkPopup,
      setProfileModalOpen,
    });
    if (linkError) {
      notify.error(linkError);
      return;
    }
    if (editMode && editJobId) {
      queryClient.setQueryData<JobDetailData | undefined>(
        queryKeys.job.preview(editJobId),
        (previous) =>
          previous
            ? {
                ...previous,
                organizationProfileIndex: safeProfileIndex,
                organizationProfileName: postedProfileName,
              }
            : previous
      );
      queryClient.invalidateQueries({
        queryKey: queryKeys.job.preview(editJobId),
      });
    }
  }

  return {
    linkGenerated,
    linkPopup,
    setLinkPopup,
    profileModalOpen,
    setProfileModalOpen,
    isPosting,
    handleNextSubmit,
  };
}
