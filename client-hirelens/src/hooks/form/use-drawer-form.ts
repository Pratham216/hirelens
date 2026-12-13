import { useAppForm } from "@hirelens/client-utils/app-form";
import { useMemo } from "react";
import type { UseFormReturn } from "react-hook-form";
import {
  type SideDrawerFormData,
  sideDrawerFormDefaults,
  sideDrawerFormSchema,
} from "@/schemas/jobs-drawer-form.schema";
import type { AllFilters } from "@/types/candidate";

function mapSideDrawerFiltersToFormValues(
  filters: AllFilters
): SideDrawerFormData {
  return {
    location: filters.location || [],
    gender: filters.gender || [],
    dateRange: filters.dateRange || { from: "", to: "" },
    noticePeriod: filters.noticePeriod || [],
    experience: filters.experience || { min: "", max: "" },
    expectedSalary: filters.expectedSalary || { min: "", max: "" },
    currentSalary: filters.currentSalary || { min: "", max: "" },
    collegeTier: filters.collegeTier || [],
    aiInterviewScore: {
      min: filters.aiInterviewScore?.min || "",
      max: filters.aiInterviewScore?.max || "",
      pendingOnly: filters.aiInterviewScore?.pendingOnly ?? false,
    },
    customFilters: filters.customFilters || [],
  };
}

export const useSideDrawerForm = (
  filters?: AllFilters
): UseFormReturn<SideDrawerFormData> & {
  resetForm: () => void;
} => {
  const values = useMemo(
    () => (filters ? mapSideDrawerFiltersToFormValues(filters) : undefined),
    [filters]
  );
  const form = useAppForm<SideDrawerFormData>(
    sideDrawerFormSchema,
    sideDrawerFormDefaults,
    { values, mode: "onChange" }
  );

  const resetForm = () => {
    form.reset(sideDrawerFormDefaults);
  };

  return {
    ...form,
    resetForm,
  };
};
