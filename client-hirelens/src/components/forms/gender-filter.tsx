import { GENDER_OPTIONS } from "@/constants/candidate-filter-options.constants";
import { MultiCheckboxFilter } from "./multi-checkbox-filter";

export const GenderFilter = ({ gender, onGenderChange }: GenderFilterProps) => (
  <MultiCheckboxFilter
    idPrefix="gender"
    onChange={onGenderChange}
    options={GENDER_OPTIONS}
    title="Gender"
    value={gender}
  />
);

export interface GenderFilterProps {
  gender: string[];
  onGenderChange: (gender: string[]) => void;
}
