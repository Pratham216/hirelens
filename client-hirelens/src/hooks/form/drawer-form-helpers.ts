import { useCallback } from "react";
import type { UseFormHandleSubmit } from "react-hook-form";
import type { SideDrawerFormData } from "@/schemas/jobs-drawer-form.schema";
import { captureError } from "@/services/analytics";
import { notify } from "@/services/notify";
import type { AllFilters, RightDrawerFilters } from "@/types/candidate";
import { applyPickedResumeFilesForDrawer } from "@/utils/file/apply-picked-resume-files";
import { RESUME_ACCEPT } from "@/utils/file/upload";
import { buildRightDrawerFilters } from "@/utils/filter/navigation-drawer";
import { validateDateRange } from "@/utils/validate/file";
import { validateMinMaxRange } from "@/utils/validate/range";
export function useSideDrawerActions(
  onOpenUploadDialog: (files?: File[]) => void
) {
  const handleUploadFilesClick = useCallback(() => {
    try {
      const input = document.createElement("input");
      input.type = "file";
      input.multiple = true;
      input.accept = RESUME_ACCEPT;
      input.onchange = (event) => {
        applyPickedResumeFilesForDrawer({ event, onOpenUploadDialog });
      };
      input.click();
    } catch (error: unknown) {
      captureError(error, { message: "Failed to handle upload files:" });
    }
  }, [onOpenUploadDialog]);

  return {
    handleUploadFilesClick,
  };
}

export function useApplyFiltersHandler(
  handleSubmit: UseFormHandleSubmit<SideDrawerFormData>,
  filters: AllFilters,
  applyFilters: (newFilters: Partial<RightDrawerFilters>) => void
) {
  return handleSubmit((formValues) => {
    const dateError = validateDateRange(formValues.dateRange);
    if (dateError) {
      notify.error(dateError);
      return;
    }

    const experienceError = validateMinMaxRange(
      formValues.experience,
      "Experience"
    );
    if (experienceError) {
      notify.error(experienceError);
      return;
    }

    if (filters.filterVisibility.showCurrentSalaryFilter) {
      const currentSalaryError = validateMinMaxRange(
        formValues.currentSalary,
        "Current salary"
      );
      if (currentSalaryError) {
        notify.error(currentSalaryError);
        return;
      }
    }

    if (filters.filterVisibility.showExpectedSalaryFilter) {
      const expectedSalaryError = validateMinMaxRange(
        formValues.expectedSalary,
        "Expected salary"
      );
      if (expectedSalaryError) {
        notify.error(expectedSalaryError);
        return;
      }
    }

    const newFilters = buildRightDrawerFilters(
      formValues,
      filters.filterVisibility
    );
    applyFilters(newFilters);

    notify.success("Filters applied successfully!");
  });
}
