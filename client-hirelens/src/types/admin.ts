export interface CronJob {
  _id: string;
  name: string;
  description?: string;
  schedule: string;
  status: "active" | "paused";
  lastRun?: string;
  nextRun?: string;
  handlerKey: string;
}

export interface CronJobLog {
  _id: string;
  startedAt: string;
  finishedAt?: string;
  durationMs?: number;
  status: "running" | "success" | "failed";
  errorMessage?: string;
  summary?: unknown;
  logs: string[];
}

export interface AdminOrg {
  _id: string;
  organization_name: string | null;
  slug: string | null;
  website: string | null;
  createdAt: string | null;
  users: number;
  jobs: number;
  applications: number;
}

export interface AdminOrgDetail extends AdminOrg {
  dependencies: {
    users: number;
    jobs: number;
    applications: number;
    candidates: number;
    comments: number;
    clientAccess: number;
  };
  organizationProfiles?: Record<string, unknown>[];
  industry?: string | null;
  companySize?: string | null;
  headquarters?: string | null;
  description?: string | null;
  linkedIn?: string | null;
  previousSlugs?: string[];
}

export interface AdminOrgUser {
  _id: string;
  userId: string;
  email: string | null;
  is_verified: boolean | null;
  createdAt: string | null;
  firstName: string;
  lastName: string;
  role: string;
  clientProfileId: string | null;
  clientProfileName: string | null;
  clientProfileIndex: number | null;
  organisationId?: string | null;
  clientOrganisationIds?: string[];
}

export interface MovePreview {
  userId: string;
  email: string | null;
  name: string;
  role: string;
  fromOrganisationId: string | null;
  fromOrganisationName: string | null;
  toOrganisationId: string;
  toOrganisationName: string | null;
  moveJobs: boolean;
  jobs: Array<{
    _id: string;
    job_title: string | null;
    company: {
      profileId: string;
      profileName: string;
      profileIndex: number;
    } | null;
  }>;
  clientCompany: {
    profileId: string;
    profileName: string;
    profileIndex: number;
  } | null;
  jobsCount: number;
  applicationsCount: number;
}

export interface MoveResult {
  userId: string;
  targetOrganisationId: string;
  moveJobs: boolean;
  jobsMoved: number;
  applicationsMoved: number;
}

export interface SlugLoginChange {
  userId: string;
  profileName: string;
  fromEmail: string;
  toEmail: string | null;
  conflict: boolean;
  passwordAction: "regenerated" | "unchanged";
  newPassword: string | null;
}

export interface SlugChangePlan {
  organisationId: string;
  currentSlug: string | null;
  newSlug: string;
  previousSlugs: string[];
  rewriteClientEmails: boolean;
  logins: SlugLoginChange[];
  blockers: string[];
  canApply: boolean;
}

export interface CompanyWebsitePlan {
  organisationId: string;
  orgSlug: string | null;
  profileId: string;
  profileName: string;
  currentWebsite: string | null;
  currentDomain: string;
  newWebsite: string;
  newDomain: string;
  rewriteClientEmails: boolean;
  logins: Array<{
    userId: string;
    profileName: string;
    fromEmail: string;
    toEmail: string | null;
    conflict: boolean;
  }>;
  blockers: string[];
  canApply: boolean;
}

export interface CompanySlugPlan {
  organisationId: string;
  orgSlug: string | null;
  profileId: string;
  profileName: string;
  currentSlug: string;
  storedSlug: string | null;
  newSlug: string;
  currentPortalPath: string | null;
  newPortalPath: string | null;
  logins: Array<{
    userId: string;
    profileName: string;
    email: string;
    passwordAction: "regenerated" | "unchanged";
    newPassword: string | null;
  }>;
  blockers: string[];
  canApply: boolean;
}

export interface AdminOrgJob {
  _id: string;
  job_title: string | null;
  status: string | null;
  organizationProfileId: string | null;
  organizationProfileName: string | null;
  added_by: string | null;
  added_by_email: string | null;
  applications: number;
  createdAt: string | null;
}

export interface AdminUserSearchResult {
  userId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  role: string | null;
  organisationId: string | null;
  organisationName: string | null;
}

export interface DriftReport {
  jobs: Record<string, unknown>[];
  applications: Record<string, unknown>[];
}

