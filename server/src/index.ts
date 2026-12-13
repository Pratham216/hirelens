import { errorHandlerMiddleware } from "@middleware/error-handler.middleware";
import { notFoundMiddleware } from "@middleware/not-found.middleware";
import { requestDurationMiddleware } from "@middleware/request-duration.middleware";
import { requestIdMiddleware } from "@middleware/request-id.middleware";
import { securityHeaders } from "@middleware/security-headers.middleware";
import authRouter from "@router/auth.router";
import chatRouter from "@router/chat.router";
import cronRouter from "@router/cron.router";
import dashboardrouter from "@router/dashboard.router";
import dashboardTransferRouter from "@router/dashboard-transfer.router";
import debugRouter from "@router/debug.router";
import fileViewRouter from "@router/file-view.router";
import healthRouter from "@router/health.router";
import loginActivityAdminRouter from "@router/login-activity-admin.router";
import router from "@router/onboarding.router";
import onboardingCandidateRouter from "@router/onboarding-candidate.router";
import orgAdminRouter from "@router/org-admin.router";
import resumeShareRouter from "@router/resume-share.router";
import systemAdminRouter from "@router/system-admin.router";
import { getCorsOrigins } from "@utils/cors.config";
import { ensureDevSecrets } from "@utils/dev-secrets.util";
import { validateDeployedEnv } from "@utils/validate-deployed-env";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { initializeApp } from "./app-initialization";
import { TRUSTED_PROXY_RANGES } from "./constants/trusted-proxies.constants";
import { mongoSanitize } from "./middleware/mongo-sanitize.middleware";
import jobsRouter from "./router/jobs.router";
import publicRouter from "./router/public.router";
import { logger } from "./utils/logger";

ensureDevSecrets();

validateDeployedEnv();

const app = express();

app.disable("x-powered-by");

// On Render behind the Cloudflare Pages proxy, set TRUST_PROXY_HOPS=2
// (Cloudflare → Render's load balancer) so req.ip is the visitor's IP.
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS);
app.set(
  "trust proxy",
  Number.isInteger(trustProxyHops) && trustProxyHops > 0
    ? trustProxyHops
    : TRUSTED_PROXY_RANGES
);
app.use(requestIdMiddleware);
app.use(securityHeaders);

app.use(requestDurationMiddleware);

app.use(
  cors({
    origin: getCorsOrigins(),
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cookieParser());

app.use(mongoSanitize);

app.use("/api/v1", healthRouter);

app.use("/api/v1/chat", chatRouter);

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/onboarding", router);
app.use("/api/v1/onboarding", onboardingCandidateRouter);
app.use("/api/v1/dashboard", dashboardrouter);
app.use("/api/v1/dashboard", dashboardTransferRouter);
app.use("/api/v1/public", publicRouter);
app.use("/api/v1/jobs", jobsRouter);
app.use("/api/v1", fileViewRouter);
app.use("/api/v1/system-admin", systemAdminRouter);
app.use("/api/v1/cron", cronRouter);
app.use("/api/v1/org-admin", orgAdminRouter);
app.use("/api/v1/login-activity-admin", loginActivityAdminRouter);
app.use("/api/v1/debug", debugRouter);
app.use(resumeShareRouter);

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

initializeApp().then(
  () => undefined,
  (error) => {
    logger.error("Failed to initialize application:", error);
    process.exitCode = 1;
  }
);

export default app;
