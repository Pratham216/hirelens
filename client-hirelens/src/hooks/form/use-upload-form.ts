import { useCallback } from "react";
import type { Control, UseFormReset } from "react-hook-form";
import { useController, useWatch } from "react-hook-form";
import type { JDFormData } from "@/schemas/jd-upload-jd-form-schema";
import { captureError } from "@/services/analytics";
import type { JDAnalysisData, JDFormState } from "@/types/jd-upload";
import type { CriteriaState } from "@/types/job";
import {
  populateFieldsFromResponse,
  updateCriteriaStateFromResponse,
} from "@/utils/map/jd-transforms";

export interface UseJdFormHandlersProps {
  control: Control<JDFormData>;
  reset: UseFormReset<JDFormData>;
  setCriteriaState: (state: CriteriaState) => void;
  setSavedJdInfo: (
    state: JDFormState | ((prev: JDFormState) => JDFormState)
  ) => void;
  criteriaState: CriteriaState;
}

export const useJdFormHandlers = ({
  control,
  reset,
  setCriteriaState,
  setSavedJdInfo,
  criteriaState,
}: UseJdFormHandlersProps) => {
  const { field: uploadedFileField } = useController({
    control,
    name: "uploadedFile",
  });
  const { field: jdHtmlField } = useController({ control, name: "jdHtml" });
  const { field: salaryVisibleField } = useController({
    control,
    name: "shouldSalaryVisible",
  });
  const formSnapshot = useWatch({ control }) as JDFormData;

  const handleFileUpload = useCallback(
    (file: File) => {
      uploadedFileField.onChange(file);
    },
    [uploadedFileField]
  );

  const handleAnalysisSuccess = useCallback(
    (data: JDAnalysisData) => {
      const htmlContent = data.aiResponse?.response.jobDescriptionHTML || "";
      const populated = data.aiResponse?.response
        ? populateFieldsFromResponse(data.aiResponse.response)
        : {};

      if (data.aiResponse?.response) {
        updateCriteriaStateFromResponse(data.aiResponse.response, setCriteriaState);
      }

      const nextValues = {
        ...formSnapshot,
        ...populated,
        content: data,
        jdHtml: htmlContent,
        jdUrl: data.uploadJDUrl || "",
      } as JDFormData;
      reset(nextValues);

      setSavedJdInfo((prev) => ({
        ...prev,
        ...nextValues,
        jdHtml: htmlContent,
        jdUrl: data.uploadJDUrl || prev.jdUrl,
      }));
    },
    [formSnapshot, reset, setCriteriaState, setSavedJdInfo]
  );

  const handleAnalysisError = useCallback((error: unknown) => {
    captureError(error);
  }, []);

  const handleEditorChange = useCallback(
    (content: string) => {
      jdHtmlField.onChange(content);
      setSavedJdInfo((prev) => ({
        ...prev,
        ...formSnapshot,
        jdHtml: content,
      }));

      if (criteriaState) {
        setCriteriaState({
          ...criteriaState,
          preview: content,
          jobDescriptionHTML: content,
        });
      }
    },
    [jdHtmlField, setSavedJdInfo, formSnapshot, setCriteriaState, criteriaState]
  );

  const handleSalaryVisibilityChange = useCallback(
    (value: boolean) => {
      salaryVisibleField.onChange(value);
    },
    [salaryVisibleField]
  );

  return {
    handleFileUpload,
    handleAnalysisSuccess,
    handleAnalysisError,
    handleEditorChange,
    handleSalaryVisibilityChange,
  };
};
