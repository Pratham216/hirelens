import { findJobApplicationDocById, findJobApplicationLeanById } from "@queries/job-application.queries";
import { getGradingTaskStatus } from "../tasks/tracked-job-status.service";
import {
  type ApplicationPipelineStatus,
  buildPipelineStatusResponse,
  type PipelineApplicationShape,
} from "./application-pipeline-status-response.service";

interface PipelineOwner {
  candidateUserId?: string | null;
  email?: string | null;
}

function ownerMatchesApplication(
  app: PipelineApplicationShape,
  owner: PipelineOwner
): boolean {
  if (!(owner.candidateUserId || owner.email)) {
    return true;
  }
  if (
    owner.candidateUserId != null &&
    app.candidateUserId !== null &&
    app.candidateUserId !== undefined &&
    owner.candidateUserId === String(app.candidateUserId)
  ) {
    return true;
  }
  return (
    owner.email != null &&
    app.email != null &&
    owner.email.toLowerCase() === app.email.toLowerCase()
  );
}

export async function getApplicationPipelineStatus(
  applicationId: string,
  owner?: PipelineOwner & { processId?: string }
): Promise<ApplicationPipelineStatus | null> {
  const app = (await findJobApplicationDocById(
    applicationId
  ).exec()) as null | PipelineApplicationShape;
  if (!app) {
    return null;
  }
  if (owner && !ownerMatchesApplication(app, owner)) {
    return null;
  }

  const scenario = { scenarioId: null, aiInterviewLink: null };
  const grading = owner?.processId
    ? await getGradingTaskStatus(owner.processId)
    : null;
  const slot = null;

  return buildPipelineStatusResponse(app, scenario, grading, slot);
}

export async function assertApplicationExists(
  applicationId: string
): Promise<void> {
  await findJobApplicationLeanById(applicationId).orFail();
}

