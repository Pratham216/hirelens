import { useAppForm } from "@hirelens/client-utils/app-form";
import { useMemo, useState } from "react";
import { WIZARD_FORM_VALIDATION } from "@/schemas/form-validation-defaults";
import type { JDFormData } from "@/schemas/jd-upload-jd-form-schema";
import { jdFormSchema } from "@/schemas/jd-upload-jd-form-schema";
import { useCriteriaStore } from "@/store/stores/criteria-store";
import { useJdStore } from "@/store/stores/jd-store";
import { DEFAULT_JD_FORM_STATE } from "@/types/jd-upload";
import {
  buildFormValuesFromSavedInfo,
  hasMeaningfulHtml,
  hasSavedJdData,
} from "@/utils/storage/sync";

export const useJdFormState = () => {
  const savedJdInfo = useJdStore((state) => state.jdState);
  const setSavedJdInfo = useJdStore((state) => state.setJdState);
  const criteriaState = useCriteriaStore((state) => state.criteriaState);
  const setCriteriaState = useCriteriaStore((state) => state.setCriteriaState);

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const formValuesFromSavedInfo = useMemo(() => {
    const hasJdHtml = hasMeaningfulHtml(savedJdInfo.jdHtml || "");

    if (hasSavedJdData(savedJdInfo)) {
      return buildFormValuesFromSavedInfo(savedJdInfo);
    }

    return {
      ...DEFAULT_JD_FORM_STATE,
      jdHtml: hasJdHtml ? savedJdInfo.jdHtml : DEFAULT_JD_FORM_STATE.jdHtml,
      shouldSalaryVisible:
        savedJdInfo.shouldSalaryVisible ??
        DEFAULT_JD_FORM_STATE.shouldSalaryVisible,
    } as JDFormData;
  }, [savedJdInfo]);

  const form = useAppForm<JDFormData>(jdFormSchema, DEFAULT_JD_FORM_STATE, {
    values: formValuesFromSavedInfo,
    ...WIZARD_FORM_VALIDATION,
    criteriaMode: "all",
  });

  return {
    form,
    isAnalyzing,
    setIsAnalyzing,
    savedJdInfo,
    setSavedJdInfo,
    criteriaState,
    setCriteriaState,
  };
};
