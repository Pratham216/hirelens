import type { JDFormData } from "@/schemas/jd-upload-jd-form-schema";
import { DEFAULT_JD_FORM_STATE, type JDFormState } from "@/types/jd-upload";
import { normalizeSelectedJobTypes } from "@/utils/map/jd-transforms";

export const hasMeaningfulHtml = (html: string): boolean => {
  if (!html || html.trim() === "" || html === "<p></p>") {
    return false;
  }
  return true;
};

export const buildFormValuesFromSavedInfo = (
  savedJdInfo: JDFormState
): JDFormData => {
  return {
    ...DEFAULT_JD_FORM_STATE,
    ...savedJdInfo,
    jdHtml: savedJdInfo.jdHtml || DEFAULT_JD_FORM_STATE.jdHtml,
    selectedTypes: normalizeSelectedJobTypes(savedJdInfo.selectedTypes),
  } as JDFormData;
};

export const hasSavedJdData = (savedJdInfo: JDFormState): boolean => {
  const hasJdHtml = hasMeaningfulHtml(savedJdInfo.jdHtml || "");
  return !!(savedJdInfo.jobTitle || hasJdHtml);
};
