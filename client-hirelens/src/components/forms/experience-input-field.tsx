import type React from "react";
import { RangeBoundsField } from "./range-bounds-field";

export interface ExperienceInputFieldProps {
  minExperience: string;
  maxExperience: string;
  experience: string;
  onMinExperienceChange: (value: string) => void;
  onMaxExperienceChange: (value: string) => void;
  onExperienceChange: (value: string) => void;
  minExperienceError?: string;
  maxExperienceError?: string;
  experienceError?: string;
}

export const ExperienceInputField: React.FC<ExperienceInputFieldProps> = ({
  minExperience,
  maxExperience,
  experience,
  onMinExperienceChange,
  onMaxExperienceChange,
  onExperienceChange,
  minExperienceError,
  maxExperienceError,
  experienceError,
}) => {
  return (
    <div className="mt-6">
      <h2 className="mb-2 font-semibold text-fg text-sm">
        Experience <span className="text-danger-600">*</span>
      </h2>
      <RangeBoundsField
        format="plain"
        max={{
          error: maxExperienceError,
          onChange: onMaxExperienceChange,
          placeholder: "Max: e.g. 2",
          value: maxExperience,
        }}
        min={{
          error: minExperienceError,
          onChange: onMinExperienceChange,
          placeholder: "Min: e.g. 1",
          value: minExperience,
        }}
        onUnitChange={onExperienceChange}
        rangeKind="experience"
        unit={experience}
        unitError={experienceError}
        unitOptions={["Months", "Years"]}
      />
    </div>
  );
};
