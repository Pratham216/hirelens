import type React from "react";
import { SearchField } from "@/components/forms/search-field";
import { ActiveImportFilters } from "@/components/overlays/import-dialog-active-filters";
import type { ImportSourcingOption } from "@/types/job-more-details";
import { JobSelectionToolbar } from "./job-selection-toolbar";

export const JobSelectionPhase: React.FC<JobSelectionPhaseProps> = ({
  jobCountLabelText,
  jobListContent,
  search,
  selectedJobIds,
  setSearch,
  setSelectedJobIds,
  locationFilter,
  setLocationFilter,
  companyFilter,
  setCompanyFilter,
  sourcingFilter,
  setSourcingFilter,
  locations,
  locationCounts,
  companies,
  companyCounts,
  sourcingOptions,
  sourcingCounts,
  isLoadingJobs,
}) => (
  <div className="flex flex-col">
    <div className="shrink-0 pb-3">
      <div className="mb-3 w-full">
        <SearchField
          icon="lucide"
          onChange={setSearch}
          placeholder="Search by job title or code..."
          shape="rounded"
          value={search}
        />
      </div>
      <div className="mb-2 flex flex-col gap-0">
        <div className="flex items-center justify-between gap-3">
          {jobCountLabelText ? (
            <span className="min-w-0 font-medium text-fg-muted text-xs">
              {jobCountLabelText}
            </span>
          ) : (
            <span />
          )}
          <JobSelectionToolbar
            companies={companies}
            companyCounts={companyCounts}
            companyFilter={companyFilter}
            isLoadingJobs={isLoadingJobs}
            locationCounts={locationCounts}
            locationFilter={locationFilter}
            locations={locations}
            setCompanyFilter={setCompanyFilter}
            setLocationFilter={setLocationFilter}
            setSourcingFilter={setSourcingFilter}
            sourcingCounts={sourcingCounts}
            sourcingFilter={sourcingFilter}
            sourcingOptions={sourcingOptions}
          />
        </div>
        {selectedJobIds.length > 0 ? (
          <span className="mt-0.5 shrink-0 self-start rounded-full bg-brand-50 px-1.5 py-px font-medium text-brand-500 text-xs uppercase leading-tight tracking-wide">
            {selectedJobIds.length} selected
          </span>
        ) : null}
      </div>
    </div>

    <ActiveImportFilters
      companyFilter={companyFilter}
      locationFilter={locationFilter}
      search={search}
      setCompanyFilter={setCompanyFilter}
      setLocationFilter={setLocationFilter}
      setSearch={setSearch}
      setSelectedJobIds={setSelectedJobIds}
      setSourcingFilter={setSourcingFilter}
      sourcingFilter={sourcingFilter}
    />

    <div className="pb-2">{jobListContent}</div>
  </div>
);

export interface JobSelectionPhaseProps {
  jobCountLabelText: string | null;
  jobListContent: React.ReactNode;
  search: string;
  selectedJobIds: string[];
  setSearch: (value: string) => void;
  setSelectedJobIds: (value: string[]) => void;
  locationFilter: string[];
  setLocationFilter: (value: string[]) => void;
  companyFilter: string[];
  setCompanyFilter: (value: string[]) => void;
  sourcingFilter: string[];
  setSourcingFilter: (value: string[]) => void;
  locations: string[];
  locationCounts: Record<string, number>;
  companies: string[];
  companyCounts: Record<string, number>;
  sourcingOptions: ImportSourcingOption[];
  sourcingCounts: Record<string, number>;
  isLoadingJobs: boolean;
}
