import type React from "react";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import { jobTypes } from "@/constants/job-types";
import { normalizeJobTypeToken } from "@/utils/format/jd-format";

export const JobTypeSelector: React.FC<JobTypeSelectorProps> = ({
  selectedTypes,
  onSelectedTypesChange,
  error,
}) => {
  const canonicalSelected = selectedTypes
    .map((type) => normalizeJobTypeToken(type))
    .filter((type) => (jobTypes as readonly string[]).includes(type));

  const handleButtonClick = (type: string) => {
    if (canonicalSelected.includes(type)) {
      onSelectedTypesChange(
        canonicalSelected.filter((selected) => selected !== type)
      );
    } else {
      onSelectedTypesChange([...canonicalSelected, type]);
    }
  };

  return (
    <div className="mt-6 w-full">
      <h2 className="mb-2 font-semibold text-fg text-sm">
        Job Type <span className="text-danger-600">*</span>
      </h2>
      <div className="types grid grid-cols-3 gap-2">
        {jobTypes.map((type) => {
          const isActive = canonicalSelected.includes(type);
          return (
            <FilterChipButton
              active={isActive}
              className={
                isActive
                  ? "w-full py-2.5 font-medium text-sm"
                  : "w-full py-2.5 font-medium text-sm hover:border-brand-300 hover:bg-brand-50 hover:text-fg"
              }
              key={type}
              onClick={() => handleButtonClick(type)}
              type="button"
            >
              {type}
            </FilterChipButton>
          );
        })}
      </div>
      {!!error && (
        <p className="mt-2 ml-2 font-medium text-danger-600 text-xs">{error}</p>
      )}
    </div>
  );
};

export interface JobTypeSelectorProps {
  selectedTypes: string[];
  onSelectedTypesChange: (types: string[]) => void;
  error?: string;
}
