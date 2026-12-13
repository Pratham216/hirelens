import { exportClassicTalentPool } from "@controller/hirelens/dashboard/export-classic-talent-pool.controller";
import { getTalentPool } from "@controller/hirelens/dashboard/get-talent-pool.controller";
import { talentPoolQuerySchema } from "@hirelens/contracts/rest-dashboard";
import { authedRoute } from "@utils/authed-route.util";
import type { Router } from "express";

export function registerTalentPoolCandidateRoutes(router: Router): void {
  authedRoute(
    router,
    "get",
    "/talent-pool",
    { query: talentPoolQuerySchema },
    getTalentPool
  );
  authedRoute(
    router,
    "get",
    "/talent-pool/export",
    { query: talentPoolQuerySchema },
    exportClassicTalentPool
  );
}
