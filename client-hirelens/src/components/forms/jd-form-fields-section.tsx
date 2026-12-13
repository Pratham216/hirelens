import type React from "react";
import type { Control } from "react-hook-form";
import { Controller } from "react-hook-form";
import { JobTitleInput } from "@/components/forms/job-title-input";
import { LocationInput2 as LocationInput } from "@/components/forms/location-input-row";
import { SalaryInput2 as SalaryInput } from "@/components/forms/salary-input-row";
import type { JDFormData } from "@/schemas/jd-upload-jd-form-schema";
import { ExperienceInputField as ExperienceInput } from "./experience-input-field";
import { JobTypeSelector } from "./job-type-selector";

export const JdFormFieldsSection: React.FC<JdFormFieldsSectionProps> = ({
  control,
  errors,
  shouldSalaryVisible,
  onSalaryVisibilityChange,
}) => (
  <>
    <Controller
      control={control}
      name="jobTitle"
      render={({ field }) => (
        <JobTitleInput
          error={errors.jobTitle?.message}
          onChange={field.onChange}
          value={field.value || ""}
        />
      )}
    />

    <Controller
      control={control}
      name="experience"
      render={({ field: experienceField }) => (
        <Controller
          control={control}
          name="minExperience"
          render={({ field: minField }) => (
            <Controller
              control={control}
              name="maxExperience"
              render={({ field: maxField }) => (
                <ExperienceInput
                  experience={experienceField.value || ""}
                  experienceError={errors.experience?.message}
                  maxExperience={maxField.value || ""}
                  maxExperienceError={errors.maxExperience?.message}
                  minExperience={minField.value || ""}
                  minExperienceError={errors.minExperience?.message}
                  onExperienceChange={experienceField.onChange}
                  onMaxExperienceChange={maxField.onChange}
                  onMinExperienceChange={minField.onChange}
                />
              )}
            />
          )}
        />
      )}
    />

    <Controller
      control={control}
      name="salary"
      render={({ field: salaryField }) => (
        <Controller
          control={control}
          name="minSalary"
          render={({ field: minField }) => (
            <Controller
              control={control}
              name="maxSalary"
              render={({ field: maxField }) => (
                <SalaryInput
                  maxSalary={maxField.value || ""}
                  maxSalaryError={errors.maxSalary?.message}
                  minSalary={minField.value || ""}
                  minSalaryError={errors.minSalary?.message}
                  onMaxSalaryChange={maxField.onChange}
                  onMinSalaryChange={minField.onChange}
                  onSalaryChange={salaryField.onChange}
                  onShouldSalaryVisibleChange={onSalaryVisibilityChange}
                  salary={salaryField.value || ""}
                  salaryError={errors.salary?.message}
                  shouldSalaryVisible={shouldSalaryVisible}
                />
              )}
            />
          )}
        />
      )}
    />

    <Controller
      control={control}
      name="selectedLocations"
      render={({ field }) => (
        <LocationInput
          error={errors.selectedLocations?.message}
          onSelectedLocationsChange={field.onChange}
          selectedLocations={field.value || []}
        />
      )}
    />

    <Controller
      control={control}
      name="selectedTypes"
      render={({ field }) => (
        <JobTypeSelector
          error={errors.selectedTypes?.message}
          onSelectedTypesChange={field.onChange}
          selectedTypes={field.value || []}
        />
      )}
    />
  </>
);

export interface JdFormFieldsSectionProps {
  control: Control<JDFormData>;
  errors: {
    jobTitle?: { message?: string };
    experience?: { message?: string };
    minExperience?: { message?: string };
    maxExperience?: { message?: string };
    salary?: { message?: string };
    minSalary?: { message?: string };
    maxSalary?: { message?: string };
    selectedLocations?: { message?: string };
    selectedTypes?: { message?: string };
  };
  shouldSalaryVisible: boolean;
  onSalaryVisibilityChange: (value: boolean) => void;
}
