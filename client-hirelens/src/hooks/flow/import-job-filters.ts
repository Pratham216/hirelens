import { useMemo, useState } from "react";
import { useDebounceValue } from "usehooks-ts";
import { useCompanyProfileQuery } from "@/hooks/query/use-company-query";
import { useUserData } from "@/hooks/query/use-user";
import type {
  ImportSourcingOption,
  JobForImport,
} from "@/types/job-more-details";
import {
  computeCompanyCounts,
  computeLocationCounts,
  computeSourcingCounts,
} from "@/utils/filter/filter-counts";
import {
  buildCompaniesList,
  jobMatchesFilters,
} from "@/utils/filter/job-match-jobs";
import { extractImportJobLocations } from "@/utils/format/location";

export function useImportJobFilters(
  allJobs: JobForImport[],
  sourcingOptionsOverride?: ImportSourcingOption[]
) {
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounceValue(search, 300);
  const [locationFilter, setLocationFilter] = useState<string[]>([]);
  const [companyFilter, setCompanyFilter] = useState<string[]>([]);
  const [sourcingFilter, setSourcingFilter] = useState<string[]>([]);
  const [sourcingOptionsState, setSourcingOptions] = useState<
    ImportSourcingOption[]
  >([]);
  const sourcingOptions = sourcingOptionsOverride ?? sourcingOptionsState;

  const userQuery = useUserData();
  const { data: profileData } = useCompanyProfileQuery();

  const locations = useMemo(
    () => extractImportJobLocations(allJobs),
    [allJobs]
  );
  const companies = useMemo(
    () => buildCompaniesList(allJobs, profileData, userQuery.data),
    [allJobs, profileData, userQuery.data]
  );

  const jobs = useMemo(
    () =>
      allJobs.filter((job) =>
        jobMatchesFilters(
          job,
          debouncedSearch,
          locationFilter,
          companyFilter,
          sourcingFilter,
          false,
          false,
          false
        )
      ),
    [allJobs, debouncedSearch, locationFilter, companyFilter, sourcingFilter]
  );

  const locationCounts = useMemo(
    () =>
      computeLocationCounts(
        allJobs,
        locations,
        debouncedSearch,
        locationFilter,
        companyFilter,
        sourcingFilter
      ),
    [
      allJobs,
      locations,
      debouncedSearch,
      locationFilter,
      companyFilter,
      sourcingFilter,
    ]
  );

  const companyCounts = useMemo(
    () =>
      computeCompanyCounts(
        allJobs,
        companies,
        debouncedSearch,
        locationFilter,
        companyFilter,
        sourcingFilter
      ),
    [
      allJobs,
      companies,
      debouncedSearch,
      locationFilter,
      companyFilter,
      sourcingFilter,
    ]
  );

  const sourcingCounts = useMemo(
    () =>
      computeSourcingCounts(
        allJobs,
        sourcingOptions,
        debouncedSearch,
        locationFilter,
        companyFilter,
        sourcingFilter
      ),
    [
      allJobs,
      sourcingOptions,
      debouncedSearch,
      locationFilter,
      companyFilter,
      sourcingFilter,
    ]
  );

  return {
    search,
    setSearch,
    debouncedSearch,
    locationFilter,
    setLocationFilter,
    companyFilter,
    setCompanyFilter,
    sourcingFilter,
    setSourcingFilter,
    sourcingOptions,
    setSourcingOptions,
    locations,
    companies,
    jobs,
    locationCounts,
    companyCounts,
    sourcingCounts,
  };
}
