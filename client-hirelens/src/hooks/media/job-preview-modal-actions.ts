import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTimeout } from "usehooks-ts";
import { paths } from "@/routes/route-paths";
import { useCriteriaStore } from "@/store/stores/criteria-store";
import { useJdGradingStore } from "@/store/stores/jd-grading-store";
import { useJdStore } from "@/store/stores/jd-store";
import { useResponsePointsStore } from "@/store/stores/response-points-store";
import type { JobDetailData } from "@/types/dashboard";
import { populateStoresFromJobDetail } from "@/utils/map/populate";

const collectPopulateStores = () => ({
  setJdState: useJdStore.getState().setJdState,
  setCriteriaState: useCriteriaStore.getState().setCriteriaState,
  setJdGrading: useJdGradingStore.getState().setJdGrading,
  setResponsePoints: useResponsePointsStore.getState().setResponsePoints,
  previousJdState: useJdStore.getState().jdState,
  previousCriteriaState: useCriteriaStore.getState().criteriaState,
  previousJdGrading: useJdGradingStore.getState().jdGrading,
  previousResponsePoints: useResponsePointsStore.getState().responsePoints,
});

export interface UseJobPreviewModalActionsParams {
  isVisible: boolean;
  jobId: string | null;
  jobDetailData: JobDetailData | undefined;
  onClose: () => void;
}

export const useJobPreviewModalActions = ({
  isVisible,
  jobId,
  jobDetailData,
  onClose,
}: UseJobPreviewModalActionsParams) => {
  const navigate = useNavigate();
  const restoreStoresRef = useRef<(() => void) | null>(null);
  const [isNavigatingToEdit, setIsNavigatingToEdit] = useState(false);
  const [navigatingResetDelay, setNavigatingResetDelay] = useState<
    number | null
  >(null);

  useTimeout(() => {
    setIsNavigatingToEdit(false);
    setNavigatingResetDelay(null);
  }, navigatingResetDelay);

  const openPreview = useCallback(() => {
    if (!jobDetailData) {
      return;
    }
    const restore = populateStoresFromJobDetail(jobDetailData, {
      stores: collectPopulateStores(),
    });
    restoreStoresRef.current = restore;
  }, [jobDetailData]);

  const closePreview = useCallback(() => {
    if (isNavigatingToEdit) {
      setNavigatingResetDelay(100);
      return;
    }
    if (restoreStoresRef.current) {
      restoreStoresRef.current();
      restoreStoresRef.current = null;
    }
  }, [isNavigatingToEdit]);

  const populatedDataRef = useRef<JobDetailData | undefined>(undefined);
  const prevVisibleRef = useRef(isVisible);

  useEffect(() => {
    if (!isVisible && prevVisibleRef.current) {
      prevVisibleRef.current = false;
      populatedDataRef.current = undefined;
      if (isNavigatingToEdit) {
        setNavigatingResetDelay(100);
      } else if (restoreStoresRef.current) {
        restoreStoresRef.current();
        restoreStoresRef.current = null;
      }
    } else if (isVisible && !prevVisibleRef.current) {
      prevVisibleRef.current = true;
    }
    if (
      isVisible &&
      jobDetailData &&
      populatedDataRef.current !== jobDetailData
    ) {
      populatedDataRef.current = jobDetailData;
      openPreview();
    }
  });

  const startEditNavigation = (): boolean => {
    if (!(jobId && jobDetailData)) {
      return false;
    }

    setIsNavigatingToEdit(true);

    populateStoresFromJobDetail(jobDetailData, {
      stores: collectPopulateStores(),
    });
    return true;
  };

  const handleEditJobHeader = () => {
    if (!startEditNavigation()) {
      return;
    }

    navigate(paths.jdUpload(), {
      state: {
        editMode: true,
        editJobId: jobId,
        editSection: "header",
      },
    });
    onClose();
  };

  const handleEditScreeningCriteria = () => {
    if (!startEditNavigation()) {
      return;
    }
    navigate(paths.criteria(), {
      state: {
        editMode: true,
        editJobId: jobId,
        editSection: "criteria",
      },
    });
    onClose();
  };

  return {
    handleEditJobHeader,
    handleEditScreeningCriteria,
    openPreview,
    closePreview,
  };
};
