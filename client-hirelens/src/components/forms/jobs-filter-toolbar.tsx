import { X } from "lucide-react";
import { JobTypeDropdown } from "@/components/forms/job-type-dropdown";
import { LocationDropdown } from "@/components/forms/location-dropdown";
import { SearchField } from "@/components/forms/search-field";
import { IconButton } from "@/components/primitives/icon-button";

export interface JobsFilterToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  locations: string[];
  locationFilter: string[];
  onLocationChange: (value: string[]) => void;
  locationCounts: Record<string, number>;
  jobTypeFilter: string[];
  onJobTypeChange: (value: string[]) => void;
  jobTypeCounts: Record<string, number>;
}

export function JobsFilterToolbar({
  searchTerm,
  onSearchChange,
  locations,
  locationFilter,
  onLocationChange,
  locationCounts,
  jobTypeFilter,
  onJobTypeChange,
  jobTypeCounts,
}: JobsFilterToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-3 shadow-2xs md:flex-row md:items-center">
      <div className="relative w-full md:flex-1">
        <SearchField
          onChange={onSearchChange}
          placeholder="Search by job title, job ID or status"
          value={searchTerm}
        />
        {searchTerm ? (
          <span className="absolute top-1/2 right-3 -translate-y-1/2">
            <IconButton
              label="Clear search"
              onClick={() => onSearchChange("")}
              size="xs"
            >
              <X aria-hidden="true" size={16} />
            </IconButton>
          </span>
        ) : null}
      </div>
      <div className="flex items-center gap-3">
        <JobTypeDropdown
          jobTypeCounts={jobTypeCounts}
          jobTypeFilter={jobTypeFilter}
          onJobTypeChange={onJobTypeChange}
        />
        <LocationDropdown
          locationCounts={locationCounts}
          locationFilter={locationFilter}
          locations={locations}
          onLocationChange={onLocationChange}
        />
      </div>
    </div>
  );
}
