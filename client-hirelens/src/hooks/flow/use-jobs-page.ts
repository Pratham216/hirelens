import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { USER_ROLES } from "@/constants/user-roles";
import { useUserData } from "@/hooks/query/use-user";
import { paths } from "@/routes/route-paths";
import { buildAgencySlug } from "@/utils/nav/slugs";
import {
  getAgencyJobsPath,
  getAgencySignInPath,
  resolveClientPortalSlugs,
} from "@/utils/storage/keys";

export function useJobsPageContext() {
  const userQuery = useUserData();
  const { agencySlug: urlAgencySlug, companySlug: urlCompanySlug } = useParams<{
    agencySlug?: string;
    companySlug?: string;
  }>();

  const portalSlugs = useMemo(
    () =>
      resolveClientPortalSlugs({
        urlAgencySlug,
        urlCompanySlug,
        clientProfileName: userQuery.data?.clientProfileName,
        clientCompanySlug: userQuery.data?.clientCompanySlug,
        clientAgencySlug: userQuery.data?.clientAgencySlug,
        buildSlug: buildAgencySlug,
      }),
    [
      urlAgencySlug,
      urlCompanySlug,
      userQuery.data?.clientProfileName,
      userQuery.data?.clientCompanySlug,
      userQuery.data?.clientAgencySlug,
    ]
  );
  const signInPath =
    portalSlugs?.agencySlug == null
      ? paths.signIn()
      : (getAgencySignInPath(portalSlugs.agencySlug) ?? paths.signIn());

  const agencyRedirectTo =
    !(userQuery.isPending || userQuery.isError) &&
    userQuery.data?.role === USER_ROLES.CLIENT &&
    !(urlAgencySlug && urlCompanySlug) &&
    portalSlugs
      ? (getAgencyJobsPath(portalSlugs.agencySlug, portalSlugs.companySlug) ??
        null)
      : null;

  return {
    userQuery,
    agencyRedirectTo,
    signInPath,
  };
}
