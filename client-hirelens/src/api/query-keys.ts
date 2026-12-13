export const queryKeys = {
  user: {
    all: ["user"] as const,

    data: () => [...queryKeys.user.all, "data"] as const,
  },
  favorites: {
    all: ["favorites"] as const,

    list: () => [...queryKeys.favorites.all, "list"] as const,
  },
  job: {
    all: ["jobData"] as const,
    detail: (jobId: string) => [...queryKeys.job.all, jobId] as const,
    data: (
      jobId: string,
      pagination?: unknown,
      filters?: unknown,
      sorting?: unknown,
      favoritesOnly?: unknown
    ) =>
      [
        ...queryKeys.job.detail(jobId),
        pagination,
        filters,
        sorting,
        favoritesOnly,
      ] as const,
    facetsAll: (jobId: string) =>
      [...queryKeys.job.detail(jobId), "facets"] as const,
    facets: (jobId: string, filters?: unknown, favoritesOnly?: unknown) =>
      [
        ...queryKeys.job.detail(jobId),
        "facets",
        filters,
        favoritesOnly,
      ] as const,
    preview: (jobId: string) =>
      [...queryKeys.job.all, "preview", jobId] as const,

    document: (documentKey: string) =>
      [...queryKeys.job.all, "document", documentKey] as const,

    list: ["jobData", "list"] as const,
    drafts: () => [...queryKeys.job.all, "drafts"] as const,
    transferEligible: () =>
      [...queryKeys.job.all, "transfer-eligible"] as const,
    customSourcingOptions: () =>
      [...queryKeys.job.all, "custom-sourcing-options"] as const,
    importSources: (targetJobId: string) =>
      [...queryKeys.job.all, "import-sources", targetJobId] as const,
  },
  files: {
    all: ["files"] as const,
    viewLink: (fileUrl: string) =>
      [...queryKeys.files.all, "view-link", fileUrl] as const,
  },
  locations: {
    all: ["locations"] as const,
    search: (query: string, limit: number) =>
      [...queryKeys.locations.all, "search", query, limit] as const,
  },
  candidate: {
    all: ["candidate"] as const,
    profile: (candidateId: string | null) =>
      [...queryKeys.candidate.all, "profile", candidateId] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    data: () => [...queryKeys.dashboard.all, "data"] as const,
    analytics: () => [...queryKeys.dashboard.all, "analytics"] as const,
    jobs: () => [...queryKeys.dashboard.all, "jobs"] as const,
    jobsLatest: (limit: number, userName?: string) =>
      [...queryKeys.dashboard.all, "jobs", "latest", limit, userName] as const,
    stageCandidates: (params: unknown) =>
      [...queryKeys.dashboard.all, "stageCandidates", params] as const,
  },
  talentPool: {
    all: ["talentPool"] as const,
    list: (params: unknown) =>
      [...queryKeys.talentPool.all, "list", params] as const,
    sourcingOptions: () =>
      [...queryKeys.talentPool.all, "sourcingOptions"] as const,
    identityCount: (params: unknown) =>
      [...queryKeys.talentPool.all, "identityCount", params] as const,
    indexed: (params: unknown) =>
      [...queryKeys.talentPool.all, "indexed", params] as const,
    indexedAll: () => [...queryKeys.talentPool.all, "indexed"] as const,
    indexedSummary: () =>
      [...queryKeys.talentPool.all, "indexedSummary"] as const,
    searches: () => [...queryKeys.talentPool.all, "indexed", "search"] as const,
    search: (request: unknown) =>
      [...queryKeys.talentPool.searches(), request] as const,
    commentLists: () => [...queryKeys.talentPool.all, "comments"] as const,
    comments: (candidateId: string) =>
      [...queryKeys.talentPool.commentLists(), candidateId] as const,
    searchResolve: (terms: unknown) =>
      [...queryKeys.talentPool.all, "searchResolve", terms] as const,
    uploads: () => [...queryKeys.talentPool.all, "uploads"] as const,
    savedSearchLists: () =>
      [...queryKeys.talentPool.all, "savedSearches", "list"] as const,
    savedSearches: (page: number) =>
      [...queryKeys.talentPool.savedSearchLists(), page] as const,
    savedSearch: (searchId: string) =>
      [
        ...queryKeys.talentPool.all,
        "savedSearches",
        "detail",
        searchId,
      ] as const,
    atsJobs: () => [...queryKeys.talentPool.all, "atsJobs"] as const,
  },
  agency: {
    all: ["agency"] as const,
    bySlug: (slug: string) => [...queryKeys.agency.all, slug] as const,
    clientPortal: (jobId: string) =>
      [...queryKeys.agency.all, "clientPortal", jobId] as const,
  },
  cron: {
    all: ["cron"] as const,
    jobs: () => [...queryKeys.cron.all, "jobs"] as const,
    logs: (jobId: string) => [...queryKeys.cron.all, "logs", jobId] as const,
  },
  loginActivityAdmin: {
    all: ["loginActivityAdmin"] as const,
    stats: () => [...queryKeys.loginActivityAdmin.all, "stats"] as const,
    events: (params: {
      page: number;
      limit: number;
      email: string;
      type: string;
    }) => [...queryKeys.loginActivityAdmin.all, "events", params] as const,
  },
  orgAdmin: {
    all: ["orgAdmin"] as const,
    orgs: (search: string) =>
      [...queryKeys.orgAdmin.all, "orgs", search] as const,
    org: (orgId: string) => [...queryKeys.orgAdmin.all, "org", orgId] as const,
    users: (orgId: string, includeClients: boolean) =>
      [...queryKeys.orgAdmin.all, "users", orgId, includeClients] as const,
    clientsWithAccess: (orgId: string) =>
      [...queryKeys.orgAdmin.all, "clients-with-access", orgId] as const,
    jobs: (orgId: string) =>
      [...queryKeys.orgAdmin.all, "jobs", orgId] as const,
    drift: () => [...queryKeys.orgAdmin.all, "drift"] as const,
    movePreview: (userId: string, targetOrgId: string, moveJobs: boolean) =>
      [
        ...queryKeys.orgAdmin.all,
        "move-preview",
        userId,
        targetOrgId,
        moveJobs,
      ] as const,
    userSearch: (q: string) =>
      [...queryKeys.orgAdmin.all, "user-search", q] as const,
    userRecord: (userId: string) =>
      [...queryKeys.orgAdmin.all, "user-record", userId] as const,
    jobRecord: (jobId: string) =>
      [...queryKeys.orgAdmin.all, "job-record", jobId] as const,
    websitePreview: (
      orgId: string,
      profileId: string,
      website: string,
      rewriteEmails: boolean
    ) =>
      [
        ...queryKeys.orgAdmin.all,
        "website-preview",
        orgId,
        profileId,
        website,
        rewriteEmails,
      ] as const,
    companySlugPreview: (orgId: string, profileId: string, slug: string) =>
      [
        ...queryKeys.orgAdmin.all,
        "company-slug-preview",
        orgId,
        profileId,
        slug,
      ] as const,
    slugPreview: (orgId: string, slug: string, rewriteEmails: boolean) =>
      [
        ...queryKeys.orgAdmin.all,
        "slug-preview",
        orgId,
        slug,
        rewriteEmails,
      ] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: (limit = 50) =>
      [...queryKeys.notifications.all, "list", limit] as const,
    unreadCount: () =>
      [...queryKeys.notifications.all, "unread-count"] as const,
  },
  chat: {
    all: ["chat"] as const,
    conversations: () => [...queryKeys.chat.all, "conversations"] as const,
    messages: (conversationId: string) =>
      [...queryKeys.chat.all, "messages", conversationId] as const,
    coRecruiters: () => [...queryKeys.chat.all, "co-recruiters"] as const,
  },
  company: {
    all: ["companyProfile"] as const,
    profile: (profileIndex?: number) =>
      [...queryKeys.company.all, profileIndex] as const,
  },
  processing: {
    all: ["processing"] as const,
    task: (taskId: string) =>
      [...queryKeys.processing.all, "task", taskId] as const,
    backgroundTask: (taskPath: string, processId: string) =>
      [
        ...queryKeys.processing.all,
        "background-task",
        taskPath,
        processId,
      ] as const,
  },
  interviewLink: {
    all: ["interviewLink"] as const,
    poll: (candidateId: string) =>
      [...queryKeys.interviewLink.all, "poll", candidateId] as const,
  },
} as const;
