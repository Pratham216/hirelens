import { X } from "lucide-react";
import { IconButton } from "@/components/primitives/icon-button";
import { LinkButton } from "@/components/primitives/link-button";

function hasActiveImportFilters(
  search: string,
  companyFilter: string[],
  locationFilter: string[],
  sourcingFilter: string[]
): boolean {
  return (
    search !== "" ||
    companyFilter.length > 0 ||
    locationFilter.length > 0 ||
    sourcingFilter.length > 0
  );
}

function clearImportFilters(
  setSearch: (value: string) => void,
  setCompanyFilter: (value: string[]) => void,
  setLocationFilter: (value: string[]) => void,
  setSourcingFilter: (value: string[]) => void,
  setSelectedJobIds: (value: string[]) => void
): void {
  setSearch("");
  setCompanyFilter([]);
  setLocationFilter([]);
  setSourcingFilter([]);
  setSelectedJobIds([]);
}

export function ActiveImportFilters({
  search,
  companyFilter,
  locationFilter,
  sourcingFilter,
  setSearch,
  setSourcingFilter,
  setCompanyFilter,
  setLocationFilter,
  setSelectedJobIds,
}: {
  search: string;
  companyFilter: string[];
  locationFilter: string[];
  sourcingFilter: string[];
  setSearch: (value: string) => void;
  setSourcingFilter: (value: string[]) => void;
  setCompanyFilter: (value: string[]) => void;
  setLocationFilter: (value: string[]) => void;
  setSelectedJobIds: (value: string[]) => void;
}) {
  if (
    !hasActiveImportFilters(
      search,
      companyFilter,
      locationFilter,
      sourcingFilter
    )
  ) {
    return null;
  }
  return (
    <div className="flex shrink-0 flex-wrap items-center pb-3 text-black text-xs">
      <span className="mr-2 font-semibold text-brand-500">
        Filters Applied:
      </span>
      {search === "" ? null : (
        <span className="my-1 mr-2 flex items-center rounded-md bg-brand-200 px-3 py-1 font-medium">
          Search
          <span className="ml-1.5 flex items-center">
            <IconButton
              label="Clear search"
              onClick={() => setSearch("")}
              shape="rounded"
              size="xs"
              tone="danger"
            >
              <X className="h-3.5 w-3.5" />
            </IconButton>
          </span>
        </span>
      )}
      {sourcingFilter.length > 0 ? (
        <span className="my-1 mr-2 flex items-center rounded-md bg-brand-200 px-3 py-1 font-medium">
          Sourcing ID
          <span className="ml-1.5 flex items-center">
            <IconButton
              label="Remove sourcing filter"
              onClick={() => setSourcingFilter([])}
              shape="rounded"
              size="xs"
              tone="danger"
            >
              <X className="h-3.5 w-3.5" />
            </IconButton>
          </span>
        </span>
      ) : null}
      {companyFilter.length > 0 ? (
        <span className="my-1 mr-2 flex items-center rounded-md bg-brand-200 px-3 py-1 font-medium">
          Company
          <span className="ml-1.5 flex items-center">
            <IconButton
              label="Remove company filter"
              onClick={() => setCompanyFilter([])}
              shape="rounded"
              size="xs"
              tone="danger"
            >
              <X className="h-3.5 w-3.5" />
            </IconButton>
          </span>
        </span>
      ) : null}
      {locationFilter.length > 0 ? (
        <span className="my-1 mr-2 flex items-center rounded-md bg-brand-200 px-3 py-1 font-medium">
          Location
          <span className="ml-1.5 flex items-center">
            <IconButton
              label="Remove location filter"
              onClick={() => setLocationFilter([])}
              shape="rounded"
              size="xs"
              tone="danger"
            >
              <X className="h-3.5 w-3.5" />
            </IconButton>
          </span>
        </span>
      ) : null}
      <span className="ml-3">
        <LinkButton
          emphasis="strong"
          onClick={() =>
            clearImportFilters(
              setSearch,
              setCompanyFilter,
              setLocationFilter,
              setSourcingFilter,
              setSelectedJobIds
            )
          }
          size="sm"
        >
          Reset
        </LinkButton>
      </span>
    </div>
  );
}
