import { Router } from "express";

import candidatesRouter from "./dashboard/candidates.router";
import engagementRouter from "./dashboard/engagement.router";
import jobsRouter from "./dashboard/jobs.router";
import profileRouter from "./dashboard/profile.router";
import sourcingRouter from "./dashboard/sourcing.router";

const router = Router();

router.use(jobsRouter);
router.use(candidatesRouter);
router.use(profileRouter);
router.use(engagementRouter);
router.use(sourcingRouter);

export default router;
