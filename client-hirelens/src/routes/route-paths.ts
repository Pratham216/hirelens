export const paths = {
  home: () => "/",
  privacy: () => "/privacy",
  terms: () => "/terms",
  signIn: () => "/signin",
  signUp: () => "/signup",
  forgotPassword: () => "/forgotpassword",
  resetPassword: () => "/resetpassword",
  otp: () => "/otp",
  dashboard: () => "/dashboard",
  dashboardShortlisted: () => "/dashboard/shortlisted",
  talentPool: () => "/talent-pool",
  talentPoolResults: () => "/talent-pool/results",
  chat: () => "/chat",
  skillBasedJd: () => "/skill-based-jd",
  createJd: () => "/skill-based-jd/create",
  createJdWithId: (id: string) => `/skill-based-jd/create?id=${id}`,
  jobs: () => "/jobs",
  jobsWithFilter: (filter: string) =>
    `/jobs?filter=${encodeURIComponent(filter)}`,

  jobDetailRoute: () => "/jobs/more/:job_id",

  agencyJobDetailRoute: () => "jobs/more/:job_id",
  jobDetail: (jobId: string) => `/jobs/more/${jobId}`,
  jobDetailPage: (jobId: string, page = 0, candidateId?: string) => {
    const params = new URLSearchParams({ page: String(page) });
    if (candidateId) {
      params.set("candidateId", candidateId);
    }
    return `/jobs/more/${jobId}?${params.toString()}`;
  },
  postJob: () => "/postjob",
  jdUpload: () => "/jdupload",
  criteria: () => "/screening-criteria",

  finalPreview: () => "/final-preview",

  adminCron: () => "/admin/cron",
  agencySignIn: (agencySlug: string) => {
    const agency = agencySlug.trim().replace(/^\/+|\/+$/g, "");
    return agency ? `/client/${agency}/signin` : "/client/signin";
  },
  agencyJobs: (agencySlug: string, companySlug: string) => {
    const agency = agencySlug.trim().replace(/^\/+|\/+$/g, "");
    const company = companySlug.trim().replace(/^\/+|\/+$/g, "");
    if (!(agency && company)) {
      return "/client/signin";
    }
    return `/client/${agency}/${company}/jobs`;
  },
  agencyJobDetail: (agencySlug: string, companySlug: string, jobId: string) => {
    const agency = agencySlug.trim().replace(/^\/+|\/+$/g, "");
    const company = companySlug.trim().replace(/^\/+|\/+$/g, "");
    const job = jobId.trim().replace(/^\/+|\/+$/g, "");
    if (!(agency && company && job)) {
      return "/client/signin";
    }
    return `/client/${agency}/${company}/jobs/more/${job}`;
  },
} as const;

export function resolveDashboardCardPath(filter: string): string {
  if (filter === "Talent Pool") {
    return paths.talentPool();
  }
  if (filter === "Shortlisted") {
    return paths.dashboardShortlisted();
  }
  return paths.jobsWithFilter(filter);
}
