import type { JobDescriptionHydrated } from "@queries/job-description.queries";
import type { IScreeningCriteriaData } from "../../types/common-imodels-i-screening-criteria-data.type";
import type { IJdData } from "../../types/common-imodels-i-jd-upload-data.type";
import {
  calculateTotalMarksFromGrading,
  normalizeJdGrading,
} from "./jd-grading.service";
import { validateJobData } from "./job-create-payload.service";
import { updateJobCoreFields } from "./job-update-fields.util";

type JobDescriptionDoc = JobDescriptionHydrated;

export interface PreparedJobUpdate {
  jdDataPayload: IJdData;
  screeningCriteriaDataPayload: IScreeningCriteriaData;
  newJdGrading: Record<string, unknown>;
  totalMarks: number;
  idealCandidateSummary: string;
  requestedOrganizationProfileIndex: number | null;
  requestedOrganizationProfileId?: string;
}

export const prepareJobUpdateData = (
  body: Record<string, unknown>
): PreparedJobUpdate => {
  const { jdData, screeningCriteriaData, jdGrading } =
    body as {
      jdData?: IJdData;
      screeningCriteriaData?: IScreeningCriteriaData;
      jdGrading?: Record<string, unknown> & { idealCandidateSummary?: unknown };
    };
  const rawProfileIndex = (body as { organizationProfileIndex?: unknown })
    .organizationProfileIndex;
  const parsedProfileIndex =
    rawProfileIndex === undefined || rawProfileIndex === null
      ? null
      : Number.parseInt(String(rawProfileIndex), 10);

  const jdDataPayload: IJdData = (jdData ?? {}) as IJdData;
  const screeningCriteriaDataPayload: IScreeningCriteriaData =
    (screeningCriteriaData ?? {}) as IScreeningCriteriaData;

  const idealCandidateSummary =
    ((jdGrading as { idealCandidateSummary?: unknown })
      ?.idealCandidateSummary as string) || "";
  if (jdGrading) {
    (jdGrading as { idealCandidateSummary?: unknown }).idealCandidateSummary =
      undefined;
  }
  const newJdGrading = normalizeJdGrading(
    (jdGrading ?? {}) as Record<string, unknown>
  );

  let totalMarks = calculateTotalMarksFromGrading(newJdGrading);
  if (Number.isNaN(totalMarks)) {
    totalMarks = 0;
  }

  validateJobData(jdDataPayload);

  return {
    jdDataPayload,
    screeningCriteriaDataPayload,
    newJdGrading,
    totalMarks,
    idealCandidateSummary,
    requestedOrganizationProfileIndex:
      parsedProfileIndex !== null &&
      Number.isFinite(parsedProfileIndex) &&
      parsedProfileIndex >= 0
        ? parsedProfileIndex
        : null,
    requestedOrganizationProfileId:
      typeof body.organizationProfileId === "string"
        ? body.organizationProfileId
        : undefined,
  };
};

export const updateJobFields = (
  existingJob: JobDescriptionDoc,
  jdDataPayload: IJdData,
  newJdGrading: Record<string, unknown>,
  totalMarks: number,
  idealCandidateSummary: string,
  screeningCriteriaDataPayload: IScreeningCriteriaData
): void => {
  updateJobCoreFields({
    existingJob,
    jdDataPayload,
    newJdGrading,
    totalMarks,
    idealCandidateSummary,
    screeningCriteriaDataPayload,
  });
};
