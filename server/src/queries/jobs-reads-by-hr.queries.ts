import { CLIENT_NOT_SHORTLISTED_MARKER } from "@hirelens/contracts/hiring-stages";
import type { Types } from "mongoose";
import {
  buildClientAllowedStageMatch,
  CLIENT_VISIBLE_STAGES,
} from "../constants/client-pipeline-stages";
import { compareCompanyProfileIds } from "../utils/company-profile-access.util";
import { aggregateJobApplications } from "./job-application.queries";
import {
  findJobRowsByAuthor,
  findJobRowsByIds,
  findJobRowsByOrganisationIds,
} from "./job-description.queries";
import { findOrganisationsByIds } from "./organisation.queries";
import {
  findUserHrOrgScope,
  findUserHrWithOrgByUserId,
} from "./user-hr.queries";

export interface JobsByHrRow {
  _id: unknown;
  organizationProfileName: string;
  profilePicture: string | null;
  candidates: number;
  aiInterviewEnabled: boolean;
  [key: string]: unknown;
}

interface OrgProfileLike {
  profileId?: string | null;
  organization_name?: string | null;
  profilePicture?: string | null;
}

interface JobOrgLike {
  _id: unknown;
  organizationProfileId?: string | null;
  organisationId?: unknown;
  organizationProfileName?: unknown;
  organizationProfileIndex?: unknown;
}

const toIdString = (value: unknown): string => {
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "object" && value !== null) {
    return String(value);
  }
  return "";
};

function resolveJobsByHrProfileName(params: {
  clientName?: string | null;
  viewerProfiles: Array<{
    organization_name?: string | null;
    profileId?: string | null;
  }>;
  viewerOrgName?: string | null;
  job: {
    organizationProfileId?: string | null;
    organizationProfileIndex?: unknown;
    organizationProfileName?: unknown;
  };
}): string {
  const { clientName, viewerProfiles, viewerOrgName, job } = params;
  if (clientName?.trim()) {
    return clientName;
  }
  if (job.organizationProfileId) {
    return (
      viewerProfiles
        .find((profile) => profile.profileId === job.organizationProfileId)
        ?.organization_name?.trim() || ""
    );
  }
  return (
    (typeof job.organizationProfileName === "string"
      ? job.organizationProfileName.trim()
      : "") ||
    viewerOrgName?.trim() ||
    ""
  );
}

function resolveJobProfileNameFromOrg(
  orgProfilesMap: Map<
    string,
    OrgProfileLike & { organizationProfiles?: OrgProfileLike[] }
  >,
  job: JobOrgLike
): string {
  const orgId = toIdString(job.organisationId);
  const jobOrg = orgId ? orgProfilesMap.get(orgId) : undefined;
  const profiles = Array.isArray(jobOrg?.organizationProfiles)
    ? (jobOrg.organizationProfiles as OrgProfileLike[])
    : [];
  if (job.organizationProfileId) {
    return (
      profiles
        .find((profile) => profile.profileId === job.organizationProfileId)
        ?.organization_name?.trim() || ""
    );
  }
  return (
    (typeof job.organizationProfileName === "string"
      ? job.organizationProfileName.trim()
      : "") ||
    jobOrg?.organization_name?.trim() ||
    ""
  );
}

function resolveJobProfilePictureFromOrg(
  orgProfilesMap: Map<
    string,
    OrgProfileLike & { organizationProfiles?: OrgProfileLike[] }
  >,
  job: JobOrgLike
): string | null {
  const orgId = toIdString(job.organisationId);
  const jobOrg = orgId ? orgProfilesMap.get(orgId) : undefined;
  const profiles = Array.isArray(jobOrg?.organizationProfiles)
    ? (jobOrg.organizationProfiles as OrgProfileLike[])
    : [];
  if (job.organizationProfileId) {
    return (
      profiles.find(
        (profile) => profile.profileId === job.organizationProfileId
      )?.profilePicture || null
    );
  }
  const name =
    typeof job.organizationProfileName === "string"
      ? job.organizationProfileName.trim().toLowerCase()
      : "";
  const profile = name
    ? profiles.find(
        (item) => item.organization_name?.trim().toLowerCase() === name
      )
    : undefined;
  return profile?.profilePicture || jobOrg?.profilePicture || null;
}

interface CountGroup {
  _id: Types.ObjectId;
  count: number;
}

const toCountMap = (rows: CountGroup[]): Map<string, number> =>
  new Map(rows.map((item) => [toIdString(item._id), item.count]));

interface ClientVisibleJob {
  _id: Types.ObjectId;
  aiInterviewEnabled?: boolean;
  organizationProfileId?: string | null;
  organizationProfileIndex?: unknown;
  organizationProfileName?: unknown;
  createdAt?: unknown;
  [key: string]: unknown;
}

function toJobsByHrRows(params: {
  jobs: ClientVisibleJob[];
  candidateCountMap: Map<string, number>;
  profileNameOf: (job: ClientVisibleJob) => string;
  pictureOf: (job: ClientVisibleJob) => string | null;
}): JobsByHrRow[] {
  return params.jobs.map((job) => {
    const { aiInterviewEnabled, ...rest } = job;
    return {
      ...rest,
      organizationProfileName: params.profileNameOf(job),
      profilePicture: params.pictureOf(job),
      candidates: params.candidateCountMap.get(toIdString(job._id)) || 0,
      aiInterviewEnabled: false,
    };
  });
}

async function findClientJobsByHr(
  clientProfileName: string,
  clientProfileId: string | null | undefined,
  orgIds: string[]
): Promise<JobsByHrRow[]> {
  const orgJobs =
    await findJobRowsByOrganisationIds(orgIds).lean<JobOrgLike[]>();

  const orgIdSet = [
    ...new Set(
      orgJobs
        .map((job) => toIdString(job.organisationId))
        .filter((id) => id !== "")
    ),
  ];
  const clientOrgs = await findOrganisationsByIds(orgIdSet);
  const orgProfilesMap = new Map(
    clientOrgs.map((org) => [toIdString(org._id), org])
  );

  const visibleJobs = orgJobs.filter(
    (job) =>
      compareCompanyProfileIds(clientProfileId, job.organizationProfileId) ??
      resolveJobProfileNameFromOrg(orgProfilesMap, job) === clientProfileName
  );
  const orgJobIds = visibleJobs.map((job) => job._id);

  const clientPipelineJobs = await aggregateJobApplications<CountGroup>([
    {
      $match: {
        jobId: { $in: orgJobIds },
        stage: { $in: [...CLIENT_VISIBLE_STAGES] },
      },
    },
    { $group: { _id: "$jobId", count: { $sum: 1 } } },
  ]);
  const activeJobIds = clientPipelineJobs.map((item) => item._id);

  const clientCandidateCounts = await aggregateJobApplications<CountGroup>([
    {
      $match: {
        jobId: { $in: activeJobIds },
        ...buildClientAllowedStageMatch(CLIENT_NOT_SHORTLISTED_MARKER),
      },
    },
    { $group: { _id: "$jobId", count: { $sum: 1 } } },
  ]);

  const jobs = await findJobRowsByIds(activeJobIds).lean<ClientVisibleJob[]>();

  const nameByJobId = new Map(
    visibleJobs.map((job) => [
      toIdString(job._id),
      resolveJobProfileNameFromOrg(orgProfilesMap, job),
    ])
  );
  const pictureByJobId = new Map(
    visibleJobs.map((job) => [
      toIdString(job._id),
      resolveJobProfilePictureFromOrg(orgProfilesMap, job),
    ])
  );

  return toJobsByHrRows({
    jobs,
    candidateCountMap: toCountMap(clientCandidateCounts),
    profileNameOf: (job) => nameByJobId.get(toIdString(job._id)) ?? "",
    pictureOf: (job) => pictureByJobId.get(toIdString(job._id)) ?? null,
  });
}

async function findRecruiterJobsByHr(
  userId: string,
  viewerProfiles: Array<{
    organization_name?: string | null;
    profileId?: string | null;
  }>,
  viewerOrgName: string | undefined
): Promise<JobsByHrRow[]> {
  const jobs = await findJobRowsByAuthor(userId).lean<ClientVisibleJob[]>();

  if (jobs.length === 0) {
    return [];
  }

  const candidateCounts = await aggregateJobApplications<CountGroup>([
    { $match: { jobId: { $in: jobs.map((job) => job._id) } } },
    { $group: { _id: "$jobId", count: { $sum: 1 } } },
  ]);

  return toJobsByHrRows({
    jobs,
    candidateCountMap: toCountMap(candidateCounts),
    profileNameOf: (job) =>
      resolveJobsByHrProfileName({
        viewerProfiles,
        viewerOrgName,
        job,
      }),
    pictureOf: () => null,
  });
}

export interface JobsByHrFilters {
  search: string;
  jobType: string[];
  location: string[];
  company: string[];
  aiInterview: string[];
  status: string[];
  excludeDrafts?: boolean;
}

interface JobsByHrCounts {
  jobType: Record<string, number>;
  location: Record<string, number>;
  aiInterview: Record<string, number>;
  company: Record<string, number>;
}

interface JobsByHrFilterOptions {
  locations: string[];
  companies: string[];
}

export interface JobsByHrPage {
  rows: JobsByHrRow[];
  total: number;
  counts: JobsByHrCounts;
  filterOptions: JobsByHrFilterOptions;
}

function rowTitle(row: JobsByHrRow): string {
  return typeof row.job_title === "string" ? row.job_title : "";
}

function rowStatus(row: JobsByHrRow): string {
  return typeof row.status === "string" ? row.status.trim() : "";
}

function rowCompany(row: JobsByHrRow): string {
  return typeof row.organizationProfileName === "string"
    ? row.organizationProfileName
    : "";
}

function rowLocation(row: JobsByHrRow): string {
  return typeof row.job_location === "string" ? row.job_location : "";
}

function rowAiInterview(row: JobsByHrRow): string {
  return row.aiInterviewEnabled ? "Enabled" : "Disabled";
}

function rowJobTypes(row: JobsByHrRow): string[] {
  const raw = (row as Record<string, unknown>).job_type;
  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === "string") {
    list = [raw];
  }
  return list
    .map((item) => String(item ?? "").trim())
    .filter((item) => item.length > 0);
}

function normalizeJobTypeToken(value: string): string {
  return value.trim().toLowerCase().replace(/[-_]/g, " ").replace(/\s+/g, " ");
}

function rowSearchText(row: JobsByHrRow): string {
  const company = rowCompany(row);
  const companyPrefix = company ? `${company} | ` : "";
  const jobTypes = rowJobTypes(row).join(" ");
  return `${rowTitle(row)} ${companyPrefix}${rowLocation(row)} ${rowStatus(row)} ${jobTypes}`.toLowerCase();
}

function rowLocations(row: JobsByHrRow): string[] {
  return rowLocation(row)
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter((part) => part.length > 0);
}

function matchesSearch(row: JobsByHrRow, search: string): boolean {
  if (!search) {
    return true;
  }
  return rowSearchText(row).includes(search.toLowerCase());
}

function matchesJobType(row: JobsByHrRow, jobType: string[]): boolean {
  if (jobType.length === 0) {
    return true;
  }
  const rowTokens = new Set(rowJobTypes(row).map(normalizeJobTypeToken));
  const searchText = rowSearchText(row);
  return jobType.some((type) => {
    if (type.includes("Inactive")) {
      return rowStatus(row) !== "active";
    }
    const needle = normalizeJobTypeToken(type.split(" ")[0]);
    if (rowTokens.has(needle)) {
      return true;
    }
    return searchText.includes(needle);
  });
}

function matchesLocation(row: JobsByHrRow, location: string[]): boolean {
  if (location.length === 0) {
    return true;
  }
  const parts = rowLocations(row);
  return parts.some((part) => location.includes(part));
}

function matchesCompany(row: JobsByHrRow, company: string[]): boolean {
  if (company.length === 0) {
    return true;
  }
  const rowValue = rowCompany(row).trim().toLowerCase();
  return company.some((c) => c.trim().toLowerCase() === rowValue);
}

function matchesAiInterview(row: JobsByHrRow, aiInterview: string[]): boolean {
  if (aiInterview.length === 0) {
    return true;
  }
  if (
    aiInterview.length === 2 &&
    aiInterview.includes("Enabled") &&
    aiInterview.includes("Disabled")
  ) {
    return true;
  }
  return aiInterview.includes(rowAiInterview(row));
}

function matchesStatus(row: JobsByHrRow, status: string[]): boolean {
  if (status.length === 0) {
    return true;
  }
  return status.includes(rowStatus(row));
}

function matchesJobsByHrFilters(
  row: JobsByHrRow,
  filters: JobsByHrFilters,
  exclude?: "jobType" | "location" | "company" | "aiInterview"
): boolean {
  return (
    matchesSearch(row, filters.search) &&
    (exclude === "jobType" || matchesJobType(row, filters.jobType)) &&
    (exclude === "location" || matchesLocation(row, filters.location)) &&
    (exclude === "company" || matchesCompany(row, filters.company)) &&
    (exclude === "aiInterview" ||
      matchesAiInterview(row, filters.aiInterview)) &&
    matchesStatus(row, filters.status)
  );
}

function countJobTypeFacet(
  rows: JobsByHrRow[],
  filters: JobsByHrFilters
): Record<string, number> {
  const jobType: Record<string, number> = {
    Active: 0,
    Inactive: 0,
    Hybrid: 0,
  };
  for (const row of rows) {
    if (!matchesJobsByHrFilters(row, filters, "jobType")) {
      continue;
    }
    if (rowStatus(row) === "active") {
      jobType.Active += 1;
    } else {
      jobType.Inactive += 1;
    }
    if (matchesJobType(row, ["Hybrid"])) {
      jobType.Hybrid += 1;
    }
  }
  return jobType;
}

function countLocationFacet(
  rows: JobsByHrRow[],
  filters: JobsByHrFilters,
  locations: string[]
): Record<string, number> {
  const location: Record<string, number> = {};
  for (const option of locations) {
    location[option] = 0;
    const needle = option.toLowerCase();
    for (const row of rows) {
      if (!matchesJobsByHrFilters(row, filters, "location")) {
        continue;
      }
      if (rowLocations(row).includes(needle)) {
        location[option] += 1;
      }
    }
  }
  return location;
}

function countAiInterviewFacet(
  rows: JobsByHrRow[],
  filters: JobsByHrFilters
): Record<string, number> {
  const aiInterview: Record<string, number> = { Enabled: 0, Disabled: 0 };
  for (const row of rows) {
    if (!matchesJobsByHrFilters(row, filters, "aiInterview")) {
      continue;
    }
    aiInterview[rowAiInterview(row)] += 1;
  }
  return aiInterview;
}

function countCompanyFacet(
  rows: JobsByHrRow[],
  filters: JobsByHrFilters,
  companies: string[]
): Record<string, number> {
  const company: Record<string, number> = {};
  for (const option of companies) {
    company[option] = 0;
  }
  for (const row of rows) {
    if (!matchesJobsByHrFilters(row, filters, "company")) {
      continue;
    }
    const match = companies.find(
      (item) =>
        item.trim().toLowerCase() === rowCompany(row).trim().toLowerCase()
    );
    if (match) {
      company[match] += 1;
    }
  }
  return company;
}

function jobsByHrCounts(
  rows: JobsByHrRow[],
  filters: JobsByHrFilters,
  filterOptions: JobsByHrFilterOptions
): JobsByHrCounts {
  return {
    jobType: countJobTypeFacet(rows, filters),
    location: countLocationFacet(rows, filters, filterOptions.locations),
    aiInterview: countAiInterviewFacet(rows, filters),
    company: countCompanyFacet(rows, filters, filterOptions.companies),
  };
}

function jobsByHrFilterOptions(
  rows: JobsByHrRow[],
  viewerProfiles: Array<{
    organization_name?: string | null;
    profileId?: string | null;
  }>,
  viewerOrgName: string | undefined
): JobsByHrFilterOptions {
  const locations: string[] = [];
  const seenLocations = new Set<string>();
  for (const row of rows) {
    for (const part of rowLocation(row)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)) {
      if (!seenLocations.has(part.toLowerCase())) {
        seenLocations.add(part.toLowerCase());
        locations.push(part);
      }
    }
  }

  const profileNames = viewerProfiles
    .map((profile) => profile.organization_name || "")
    .filter(Boolean);
  let companies: string[] = profileNames;
  if (companies.length === 0 && viewerOrgName) {
    companies = [viewerOrgName];
  }

  return { locations, companies };
}

interface ViewerJobScope {
  rows: JobsByHrRow[];
  viewerProfiles: Array<{
    organization_name?: string | null;
    profileId?: string | null;
  }>;
  viewerOrgName: string | undefined;
}

async function resolveViewerJobScope(userId: string): Promise<ViewerJobScope> {
  const userHr = await findUserHrWithOrgByUserId(userId)
    .lean<{
      role?: string;
      clientProfileName?: string | null;
      clientProfileId?: string | null;
      organisationId?: {
        organization_name?: string;
        organizationProfiles?: Array<{
          organization_name?: string | null;
          profileId?: string | null;
        }>;
      } | null;
    }>()
    .orFail();

  const organisation = userHr?.organisationId;
  const viewerProfiles = Array.isArray(organisation?.organizationProfiles)
    ? organisation.organizationProfiles
    : [];
  const viewerOrgName = organisation?.organization_name;

  if (userHr?.role !== "client") {
    return {
      rows: await findRecruiterJobsByHr(userId, viewerProfiles, viewerOrgName),
      viewerProfiles,
      viewerOrgName,
    };
  }

  const viewerScope = await findUserHrOrgScope(userId);
  const viewerOrgIds = [
    viewerScope?.organisationId,
    ...(viewerScope?.clientOrganisationIds || []),
  ]
    .map((id) => String(id || ""))
    .filter((id) => id.length > 0);
  if (viewerOrgIds.length === 0) {
    return { rows: [], viewerProfiles, viewerOrgName };
  }

  const clientProfileName = userHr.clientProfileName?.trim() || "";
  if (!(clientProfileName || userHr.clientProfileId)) {
    return { rows: [], viewerProfiles, viewerOrgName };
  }
  return {
    rows: await findClientJobsByHr(
      clientProfileName,
      userHr.clientProfileId,
      viewerOrgIds
    ),
    viewerProfiles,
    viewerOrgName,
  };
}

function paginateJobsByHrRows(
  rows: JobsByHrRow[],
  filters: JobsByHrFilters & { page?: number; limit?: number },
  viewerProfiles: Array<{
    organization_name?: string | null;
    profileId?: string | null;
  }>,
  viewerOrgName: string | undefined
): JobsByHrPage {
  const normalized: JobsByHrFilters = {
    search: filters.search ?? "",
    jobType: filters.jobType ?? [],
    location: (filters.location ?? []).map((item) => item.toLowerCase()),
    company: filters.company ?? [],
    aiInterview: filters.aiInterview ?? [],
    status: filters.status ?? [],
  };
  const filtered = rows.filter((row) =>
    matchesJobsByHrFilters(row, normalized)
  );
  const filterOptions = jobsByHrFilterOptions(
    rows,
    viewerProfiles,
    viewerOrgName
  );
  const counts = jobsByHrCounts(rows, normalized, filterOptions);

  const page = Math.max(1, Math.floor(filters.page ?? 1) || 1);
  const limit =
    filters.limit === undefined
      ? filtered.length
      : Math.max(1, Math.floor(filters.limit) || filtered.length);

  return {
    rows: filtered.slice((page - 1) * limit, page * limit),
    total: filtered.length,
    counts,
    filterOptions,
  };
}

export async function findJobsByHr(
  userId: string,
  filters?: JobsByHrFilters & { page?: number; limit?: number }
): Promise<JobsByHrRow[] | JobsByHrPage> {
  const { rows, viewerProfiles, viewerOrgName } =
    await resolveViewerJobScope(userId);

  if (!filters) {
    return rows;
  }

  const visibleRows = filters.excludeDrafts
    ? rows.filter((row) => rowStatus(row) !== "drafted")
    : rows;

  return paginateJobsByHrRows(
    visibleRows,
    filters,
    viewerProfiles,
    viewerOrgName
  );
}
