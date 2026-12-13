import { InfoTooltip } from "@/components/primitives/info-tooltip";
import { TextField } from "@/components/primitives/text-field";
import { isDateRangeInvalid } from "@/utils/validate/file";

export const DateRangeFilter = ({
  dateRange,
  onDateRangeChange,
}: DateRangeFilterProps) => {
  const isInvalid = isDateRangeInvalid(dateRange);
  const fromVal = dateRange?.from ?? "";
  const toVal = dateRange?.to ?? "";

  return (
    <div className="py-4">
      <h3 className="mb-2.5 flex items-center gap-1 font-semibold text-fg text-sm">
        Applied between
        <InfoTooltip label="About application date range" side="top">
          <span className="block">Filter candidates based on</span>
          <span className="block">when they applied for the job</span>
        </InfoTooltip>
      </h3>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col">
          <label
            className="mb-1 text-fg-muted text-xs"
            htmlFor="date-range-from"
          >
            From
          </label>
          <TextField
            fullWidth={false}
            id="date-range-from"
            invalid={isInvalid}
            max={toVal || undefined}
            onChange={(e) =>
              onDateRangeChange({ from: e.target.value, to: toVal })
            }
            type="date"
            value={fromVal}
            variant="filter"
          />
        </div>
        <div className="flex flex-col">
          <label className="mb-1 text-fg-muted text-xs" htmlFor="date-range-to">
            To
          </label>
          <TextField
            fullWidth={false}
            id="date-range-to"
            invalid={isInvalid}
            min={fromVal || undefined}
            onChange={(e) =>
              onDateRangeChange({ from: fromVal, to: e.target.value })
            }
            type="date"
            value={toVal}
            variant="filter"
          />
        </div>
      </div>
      {isInvalid ? (
        <p className="mt-1 text-danger-500 text-xs">
          From date cannot be after to date
        </p>
      ) : null}
    </div>
  );
};

export interface DateRangeFilterProps {
  dateRange: { from: string; to: string };
  onDateRangeChange: (dateRange: { from: string; to: string }) => void;
}
