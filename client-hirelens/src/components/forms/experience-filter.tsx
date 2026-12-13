import { InfoTooltip } from "@/components/primitives/info-tooltip";
import type { Range } from "@/types/candidate";
import { MinMaxRangeFilter } from "./min-max-range-filter";
export const ExperienceFilter = ({
  experience,
  onExperienceChange,
}: ExperienceFilterProps) => (
  <MinMaxRangeFilter
    errorLabel="Minimum experience cannot exceed maximum"
    idPrefix="experience"
    onChange={onExperienceChange}
    title="Experience (years)"
    tooltip={
      <InfoTooltip label="About experience filter">
        Returns candidates with experience approximately between the selected
        range
      </InfoTooltip>
    }
    value={experience}
  />
);

export interface ExperienceFilterProps {
  experience: Range;
  onExperienceChange: (experience: Range) => void;
}
