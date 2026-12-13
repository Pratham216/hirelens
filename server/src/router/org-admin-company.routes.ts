import {
  changeCompanySlug,
  patchCompany,
  previewCompanySlug,
} from "@controller/org-admin/org-company.controller";
import {
  changeCompanyWebsite,
  previewCompanyWebsite,
} from "@controller/org-admin/org-slug.controller";
import {
  companyParamsSchema,
  companySlugChangeBodySchema,
  companyUpdateBodySchema,
  companyWebsiteChangeBodySchema,
} from "@hirelens/contracts/rest-org-admin";
import { publicRoute } from "@utils/authed-route.util";
import type { Router } from "express";

export function registerOrgCompanyRoutes(router: Router): void {
  publicRoute(
    router,
    "post",
    "/orgs/:id/companies/:profileId/website-preview",
    { params: companyParamsSchema, body: companyWebsiteChangeBodySchema },
    previewCompanyWebsite
  );
  publicRoute(
    router,
    "patch",
    "/orgs/:id/companies/:profileId/website",
    { params: companyParamsSchema, body: companyWebsiteChangeBodySchema },
    changeCompanyWebsite
  );
  publicRoute(
    router,
    "patch",
    "/orgs/:id/companies/:profileId",
    { params: companyParamsSchema, body: companyUpdateBodySchema },
    patchCompany
  );
  publicRoute(
    router,
    "post",
    "/orgs/:id/companies/:profileId/slug-preview",
    { params: companyParamsSchema, body: companySlugChangeBodySchema },
    previewCompanySlug
  );
  publicRoute(
    router,
    "patch",
    "/orgs/:id/companies/:profileId/slug",
    { params: companyParamsSchema, body: companySlugChangeBodySchema },
    changeCompanySlug
  );
}
