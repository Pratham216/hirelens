import { healthCheck } from "@controller/health.controller";
import { Router } from "express";

const healthRouter = Router();

healthRouter.get("/health", healthCheck);

export default healthRouter;
