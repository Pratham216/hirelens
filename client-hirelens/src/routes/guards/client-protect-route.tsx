import { Navigate, Outlet } from "react-router-dom";
import { USER_ROLES } from "@/constants/user-roles";
import { useUserData } from "@/hooks/query/use-user";
import { GuardLoading } from "@/routes/guards/guard-loading";
import { paths } from "@/routes/route-paths";
import { buildAgencySlug } from "@/utils/nav/slugs";
import {
  getAgencyJobsPath,
  resolveClientPortalSlugs,
} from "@/utils/storage/keys";

export function ClientProtectRoute() {
  const userQuery = useUserData();

  if (userQuery.isPending) {
    return <GuardLoading label="Checking your workspace…" />;
  }

  const user = userQuery.isError ? null : userQuery.data;
  const isClient = user?.role === USER_ROLES.CLIENT;
  if (!isClient) {
    return <Outlet />;
  }

  const portal = resolveClientPortalSlugs({
    clientProfileName: user?.clientProfileName,
    clientCompanySlug: user?.clientCompanySlug,
    clientAgencySlug: user?.clientAgencySlug,
    buildSlug: buildAgencySlug,
  });
  if (portal) {
    const jobsPath = getAgencyJobsPath(portal.agencySlug, portal.companySlug);
    if (jobsPath) {
      return <Navigate replace to={jobsPath} />;
    }
  }

  return <Navigate replace to={paths.jobs()} />;
}
