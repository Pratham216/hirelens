import { SlidersHorizontal } from "lucide-react";
import type { Control } from "react-hook-form";
import { Controller } from "react-hook-form";
import { PrimaryButton } from "@/components/primitives/primary-button";
import type { SideDrawerFormData } from "@/schemas/jobs-drawer-form.schema";
import { DateRangeFilter } from "../forms/date-range-filter";
import { ExperienceFilter } from "../forms/experience-filter";
import { GenderFilter } from "../forms/gender-filter";

export interface SideDrawerFiltersPanelProps {
  control: Control<SideDrawerFormData>;
  onApplyFilters: () => void;
}

export function SideDrawerFiltersPanel({
  control,
  onApplyFilters,
}: SideDrawerFiltersPanelProps) {
  return (
    <section className="rounded-2xl border border-border bg-white p-4 shadow-2xs">
      <div className="flex items-center gap-2 border-border border-b pb-3">
        <SlidersHorizontal
          aria-hidden="true"
          className="h-4 w-4 text-brand-600"
        />
        <h2 className="font-semibold text-base text-fg">Filters</h2>
      </div>
      <div className="divide-y divide-border">
      <Controller
        control={control}
        name="dateRange"
        render={({ field }) => (
          <DateRangeFilter
            dateRange={field.value}
            onDateRangeChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="experience"
        render={({ field }) => (
          <ExperienceFilter
            experience={field.value}
            onExperienceChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="gender"
        render={({ field }) => (
          <GenderFilter gender={field.value} onGenderChange={field.onChange} />
        )}
      />
      </div>
      <div className="mt-4">
        <PrimaryButton
          fullWidth
          onClick={onApplyFilters}
          size="sm"
          type="button"
        >
          Apply filters
        </PrimaryButton>
      </div>
    </section>
  );
}
