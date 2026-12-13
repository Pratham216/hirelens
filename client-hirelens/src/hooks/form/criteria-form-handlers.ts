import type { ScreeningCriteriaRequest } from "@hirelens/contracts/rest-onboarding";
import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { paths } from "@/routes/route-paths";
import type { CriteriaFormData } from "@/schemas/screening-criteria-criteria-form-schema";
import { postJdFields } from "@/services/screening-criteria-service";
import { notify } from "@/services/notify";
import { useCriteriaStore } from "@/store/stores/criteria-store";
import { useJdGradingStore } from "@/store/stores/jd-grading-store";
import { useResponsePointsStore } from "@/store/stores/response-points-store";
import {
  buildJdGradingFromForm,
  buildMergedJdGrading,
} from "@/utils/map/grading";
export interface UseCriteriaFormHandlersProps {
  onPopupOpen: () => void;
  sourceJdId?: string;
}

export const useCriteriaFormHandlers = ({
  onPopupOpen,
}: UseCriteriaFormHandlersProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const comingFromDuplicateJob = (
    location.state as { comingFromDuplicateJob?: boolean }
  )?.comingFromDuplicateJob;
  const jobData = (location.state as { jobData?: unknown })?.jobData;
  const criteriaState = useCriteriaStore((state) => state.criteriaState);
  const setCriteriaState = useCriteriaStore((state) => state.setCriteriaState);
  const setJdGrading = useJdGradingStore((state) => state.setJdGrading);
  const setResponsePoints = useResponsePointsStore(
    (state) => state.setResponsePoints
  );

  const fullText = criteriaState.preview || "";
  const jobTitle = criteriaState.jobTitle || "";
  const jonDescHTML = criteriaState.jobDescriptionHTML || "";

  const updateCriteriaState = useCallback(
    (formData: CriteriaFormData) => {
      setCriteriaState({
        experience: formData.experience || [],
        education: formData.education || [],
        technical: formData.technicalSkills || [],
        softskill: formData.softSkills || [],
        preview: fullText,
        jobTitle: criteriaState.jobTitle,
        jobDescriptionHTML: jonDescHTML,
      });
    },
    [fullText, criteriaState.jobTitle, jonDescHTML, setCriteriaState]
  );

  const handleNextSubmit = useCallback(
    async (formData: CriteriaFormData): Promise<void> => {
      const data: ScreeningCriteriaRequest = {
        experience: formData.experience || [],
        education: formData.education || [],
        technicalSkills: formData.technicalSkills || [],
        softSkills: formData.softSkills || [],
      };

      updateCriteriaState(formData);

      await postJdFields(data).then(
        (responseData) => {
          setResponsePoints(responseData.data.aiResponse?.response ?? null);
          onPopupOpen();

          if (responseData.data.jdGrading?.response) {
            setJdGrading(
              buildMergedJdGrading(responseData.data.jdGrading.response, data)
            );
          } else {
            setJdGrading(buildJdGradingFromForm(data));
          }
        },
        (error) => {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to process job description. Please try again.";

          notify.error(errorMessage);
        }
      );
    },
    [updateCriteriaState, setJdGrading, setResponsePoints, onPopupOpen]
  );

  const handleBackSubmit = useCallback(
    (formData: CriteriaFormData): void => {
      updateCriteriaState(formData);
      navigate(paths.jdUpload(), {
        state: {
          insideJDFlow: true,
          comingFromDuplicateJob,
          jobData,
        },
      });
    },
    [updateCriteriaState, navigate, comingFromDuplicateJob, jobData]
  );

  return {
    fullText,
    jobTitle,
    handleNextSubmit,
    handleBackSubmit,
  };
};
