import { CompanyDropdown } from "@/components/forms/company-dropdown";
import type { ImportSourcingOption } from "@/types/job-more-details";
import { LocationDropdown } from "./location-dropdown";
import { SourcingDropdown } from "./sourcing-dropdown";

export function JobSelectionToolbar({
  sourcingOptions,
  sourcingCounts,
  sourcingFilter,
  setSourcingFilter,
  isLoadingJobs,
  companies,
  companyCounts,
  companyFilter,
  setCompanyFilter,
  locations,
  locationCounts,
  locationFilter,
  setLocationFilter,
}: {
  sourcingOptions: ImportSourcingOption[];
  sourcingCounts: Record<string, number>;
  sourcingFilter: string[];
  setSourcingFilter: (value: string[]) => void;
  isLoadingJobs: boolean;
  companies: string[];
  companyCounts: Record<string, number>;
  companyFilter: string[];
  setCompanyFilter: (value: string[]) => void;
  locations: string[];
  locationCounts: Record<string, number>;
  locationFilter: string[];
  setLocationFilter: (value: string[]) => void;
}) {
  return (
    <div className="flex shrink-0 items-center justify-end gap-2">
      <div className="flex shrink-0 items-center gap-2">
        <SourcingDropdown
          isLoading={isLoadingJobs}
          onSourcingChange={setSourcingFilter}
          sourcingCounts={sourcingCounts}
          sourcingFilter={sourcingFilter}
          sourcingOptions={sourcingOptions}
        />
        {isLoadingJobs || companies.length >= 1 ? (
          <CompanyDropdown
            companies={companies}
            companyCounts={companyCounts}
            companyFilter={companyFilter}
            onCompanyChange={setCompanyFilter}
          />
        ) : null}
        <LocationDropdown
          locationCounts={locationCounts}
          locationFilter={locationFilter}
          locations={locations}
          onLocationChange={setLocationFilter}
        />
      </div>
    </div>
  );
}
