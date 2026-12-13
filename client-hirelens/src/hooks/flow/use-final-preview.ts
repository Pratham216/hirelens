import { useEffect, useState } from "react";
import type { CompanyProfileTab } from "@/types/company-profile";
import type { JobDetails } from "@/types/job";
import {
  findProfileIndexByName,
  resolveFinalPreviewProfileIndex,
} from "@/utils/validate/checks";
import { getJdCompanyName } from "../../utils/feedback/submission-data";

interface UseFinalPreviewProfileSelectionParams {
  editMode: boolean;
  editJobOrganizationProfileIndex?: number;
  editJobOrganizationProfileId?: string | null;
  editJobOrganizationProfileName?: string | null;
  comingFromDuplicateJob: boolean;
  duplicateJobData?: JobDetails;
  sourceJdId?: string;
  organizationProfiles: CompanyProfileTab[];
}

export function useFinalPreviewProfileSelection(
  params: UseFinalPreviewProfileSelectionParams
) {
  const [selectedProfileIndex, setSelectedProfileIndex] = useState(0);
  const {
    editMode,
    editJobOrganizationProfileIndex,
    editJobOrganizationProfileId,
    editJobOrganizationProfileName,
    comingFromDuplicateJob,
    duplicateJobData,
    sourceJdId,
    organizationProfiles,
  } = params;

  useEffect(() => {
    const idx = resolveFinalPreviewProfileIndex({
      editMode,
      editJobOrganizationProfileIndex,
      editJobOrganizationProfileId,
      editJobOrganizationProfileName,
      comingFromDuplicateJob,
      duplicateJobData,
      organizationProfiles,
    });
    if (idx !== null) {
      setSelectedProfileIndex(idx);
      return;
    }
    if (!(sourceJdId && organizationProfiles.length > 0) || editMode) {
      return;
    }
    if (comingFromDuplicateJob) {
      return;
    }
    let cancelled = false;
    getJdCompanyName(sourceJdId).then((companyName) => {
      if (cancelled || !companyName) {
        return;
      }
      const matchedIndex = findProfileIndexByName(
        organizationProfiles,
        companyName
      );
      if (matchedIndex !== -1) {
        setSelectedProfileIndex(matchedIndex);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [
    editMode,
    editJobOrganizationProfileIndex,
    editJobOrganizationProfileId,
    editJobOrganizationProfileName,
    comingFromDuplicateJob,
    duplicateJobData,
    sourceJdId,
    organizationProfiles,
  ]);

  return { selectedProfileIndex, setSelectedProfileIndex };
}
