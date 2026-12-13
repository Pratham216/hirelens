import { bareHttp, isAxiosError } from "@hirelens/api-client/axios-helpers";
import { clearAuthCookies } from "@/api/auth-token";
import { STORAGE_KEYS } from "@/constants/storage-keys";
import { paths } from "@/routes/route-paths";
import { buildAgencySlug, buildPortalPath } from "@/utils/nav/slugs";

function validPortalSlug(value: string | null | undefined): string | null {
  const normalized = buildAgencySlug(value);
  return normalized || null;
}

export const getAgencySignInPath = (
  agencySlug: string | null | undefined
): string | null => {
  const agency = validPortalSlug(agencySlug);
  if (!agency) {
    return null;
  }
  return buildPortalPath("client", agency, "signin");
};

export const getAgencyJobsPath = (
  agencySlug: string | null | undefined,
  companySlug: string | null | undefined
): string | null => {
  const agency = validPortalSlug(agencySlug);
  const company = validPortalSlug(companySlug);
  if (!(agency && company)) {
    return null;
  }
  return buildPortalPath("client", agency, company, "jobs");
};

export const getAgencyJobDetailsPath = (
  agencySlug: string | null | undefined,
  companySlug: string | null | undefined,
  jobId: string | null | undefined
): string | null => {
  const agency = validPortalSlug(agencySlug);
  const company = validPortalSlug(companySlug);
  const job = (jobId || "").trim().replace(/^\/+|\/+$/g, "");
  if (!(agency && company && job) || job.includes("/")) {
    return null;
  }
  const base = buildPortalPath("client", agency, company, "jobs", "more");
  return `${base}/${encodeURIComponent(job)}`;
};

export const resolveClientPortalSlugs = (params: {
  urlAgencySlug?: string | null;
  urlCompanySlug?: string | null;
  clientProfileName?: string | null;
  clientCompanySlug?: string | null;
  clientAgencySlug?: string | null;
  buildSlug: (name: string | null | undefined) => string;
}): { agencySlug: string; companySlug: string } | null => {
  const agencyFromUrl = buildAgencySlug(params.urlAgencySlug);
  const companyFromUrl = buildAgencySlug(params.urlCompanySlug);
  const agencyFromAccount = params.buildSlug(params.clientAgencySlug);
  const companyFromProfile =
    params.buildSlug(params.clientCompanySlug) ||
    params.buildSlug(params.clientProfileName);

  const agencySlug = agencyFromUrl || agencyFromAccount || null;
  const companySlug = companyFromUrl || companyFromProfile || null;

  if (!(agencySlug && companySlug)) {
    return null;
  }

  return { agencySlug, companySlug };
};

export interface ClearJobPostingResets {
  resetJdState: () => void;
  resetCriteriaState: () => void;
  resetJdGrading: () => void;
  resetResponsePoints: () => void;
}

export const createClearJobPostingStates =
  (resets: ClearJobPostingResets) => () => {
    resets.resetJdState();
    resets.resetCriteriaState();
    resets.resetJdGrading();
    resets.resetResponsePoints();
  };

export const SESSION_REPLACED_CODE = "SESSION_REPLACED";
const SESSION_REPLACED_FLAG = STORAGE_KEYS.SESSION_REPLACED;

export const consumeSessionReplacedFlag = (): boolean => {
  const flagged = sessionStorage.getItem(SESSION_REPLACED_FLAG) === "1";
  if (flagged) {
    sessionStorage.removeItem(SESSION_REPLACED_FLAG);
  }
  return flagged;
};

export const markSessionReplaced = (): void => {
  sessionStorage.setItem(SESSION_REPLACED_FLAG, "1");
};

const handleSessionReplaced = () => {
  clearAuthCookies();
  sessionStorage.setItem(SESSION_REPLACED_FLAG, "1");
  window.location.assign(paths.signIn());
};

function isSessionReplacedCode(code: unknown): boolean {
  return (
    typeof code === "string" &&
    code.toLowerCase() === SESSION_REPLACED_CODE.toLowerCase()
  );
}

bareHttp.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      const data = error.response.data as
        | { code?: string; error?: { code?: string } }
        | undefined;
      if (
        data &&
        typeof data === "object" &&
        (isSessionReplacedCode(data.code) ||
          isSessionReplacedCode(data.error?.code))
      ) {
        handleSessionReplaced();
      }
    }
    return Promise.reject(error);
  }
);
