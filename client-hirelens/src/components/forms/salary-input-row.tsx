import type React from "react";
import { InlineCheckbox } from "@/components/primitives/inline-checkbox";
import { RangeBoundsField } from "./range-bounds-field";

interface SalaryInputFieldProps {
  minSalary: string;
  maxSalary: string;
  salary: string;
  shouldSalaryVisible: boolean;
  onMinSalaryChange: (value: string) => void;
  onMaxSalaryChange: (value: string) => void;
  onSalaryChange: (value: string) => void;
  onShouldSalaryVisibleChange: (value: boolean) => void;
  minSalaryError?: string;
  maxSalaryError?: string;
  salaryError?: string;
}

const SalaryInputField: React.FC<SalaryInputFieldProps> = ({
  minSalary,
  maxSalary,
  salary,
  shouldSalaryVisible,
  onMinSalaryChange,
  onMaxSalaryChange,
  onSalaryChange,
  onShouldSalaryVisibleChange,
  minSalaryError,
  maxSalaryError,
  salaryError,
}) => {
  return (
    <div className="mt-6">
      <h2 className="mb-2 font-semibold text-fg text-sm">
        Salary Range <span className="text-danger-600">*</span>
      </h2>
      <RangeBoundsField
        format="inr"
        max={{
          error: maxSalaryError,
          onChange: onMaxSalaryChange,
          placeholder: "Max: e.g. 20000",
          value: maxSalary,
        }}
        min={{
          error: minSalaryError,
          onChange: onMinSalaryChange,
          placeholder: "Min: e.g. 10000",
          value: minSalary,
        }}
        onUnitChange={onSalaryChange}
        rangeKind="salary"
        unit={salary}
        unitError={salaryError}
        unitOptions={["Per Month", "Per Year"]}
      />
      <div className="mt-3 flex flex-row items-center gap-2 text-fg-muted text-sm">
        <span className="shrink-0">
          <InlineCheckbox
            checked={shouldSalaryVisible}
            id="salaryToggle"
            onCheckedChange={() =>
              onShouldSalaryVisibleChange(!shouldSalaryVisible)
            }
          />
        </span>
        <label className="min-w-0 flex-1" htmlFor="salaryToggle">
          Show the salary range to candidates
        </label>
      </div>
    </div>
  );
};

export { SalaryInputField as SalaryInput2 };
