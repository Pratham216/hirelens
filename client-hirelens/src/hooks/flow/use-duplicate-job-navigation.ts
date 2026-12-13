import { useNavigate } from "react-router-dom";
import { useGuardJobCreation } from "@/hooks/nav/job-posting-limit-gate";
import { paths } from "@/routes/route-paths";
import { useCriteriaStore } from "@/store/stores/criteria-store";
import { useJdGradingStore } from "@/store/stores/jd-grading-store";
import { useJdStore } from "@/store/stores/jd-store";
import { useResponsePointsStore } from "@/store/stores/response-points-store";
import type { JobDetails } from "@/types/job";
import { mapJobDetailsToJobDetailData } from "@/utils/map/jd-transforms-job";
import { populateStoresFromJobDetail } from "@/utils/map/populate";

const useDuplicateJobData = () => (jobDetails: JobDetails) => {
  const detail = mapJobDetailsToJobDetailData(jobDetails, {
    mode: "duplicate",
  });
  populateStoresFromJobDetail(detail, {
    mode: "duplicate",
    stores: {
      setJdState: useJdStore.getState().setJdState,
      setCriteriaState: useCriteriaStore.getState().setCriteriaState,
      setJdGrading: useJdGradingStore.getState().setJdGrading,
      setResponsePoints: useResponsePointsStore.getState().setResponsePoints,
      previousJdState: useJdStore.getState().jdState,
      previousCriteriaState: useCriteriaStore.getState().criteriaState,
      previousJdGrading: useJdGradingStore.getState().jdGrading,
      previousResponsePoints: useResponsePointsStore.getState().responsePoints,
    },
  });
};

export const useDuplicateJobNavigation = () => {
  const navigate = useNavigate();
  const duplicateJobData = useDuplicateJobData();
  const guardJobCreation = useGuardJobCreation();
  return (jobDetails: JobDetails) => {
    guardJobCreation(() => {
      duplicateJobData(jobDetails);
      navigate(paths.jdUpload(), {
        state: {
          comingFromDuplicateJob: true,
          jobData: jobDetails,
        },
      });
    });
  };
};
