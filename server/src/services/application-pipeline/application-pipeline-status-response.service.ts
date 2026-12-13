interface ApplicationPipelineStageStatus {
  submitted: boolean;
  parsed: boolean;
  graded: boolean;
  scenario: boolean;
  linked: boolean;
}

export interface ApplicationPipelineStatus {
  applicationId: string;
  stages: ApplicationPipelineStageStatus;
  scenarioId: string | null;
  aiInterviewLink: string | null;
  grading?: { state: string; progress: unknown } | null;
  scenarioSlot?: {
    status: "ready" | "pending" | "failed" | "missing";
    requestKey: string;
    scenarioId?: string | null;
    error?: string | null;
  } | null;
}

export interface PipelineApplicationShape {
  _id: unknown;
  email?: string;
  candidateUserId?: unknown;
  jobId?: unknown;
  firstName?: string | null;
  resumeParsedData?: unknown;
  cvGrading?: {
    profile_details?: { summary?: unknown; email?: string; name?: string };
  } | null;
}

export interface PipelineScenarioShape {
  scenarioId: string | null;
  aiInterviewLink: string | null;
}

export interface PipelineGradingShape {
  state: string;
  progress: unknown;
}

export interface PipelineSlotShape {
  status: "ready" | "pending" | "failed" | "missing";
  requestKey: string;
  scenarioId?: string | null;
  error?: string | null;
}

function hasParsedResume(app: { resumeParsedData?: unknown }): boolean {
  const data = app.resumeParsedData;
  if (!data || typeof data !== "object") {
    return false;
  }
  return Object.keys(data).length > 0;
}

function hasGradedCv(app: {
  cvGrading?: {
    profile_details?: { summary?: unknown };
  } | null;
}): boolean {
  const summary = app.cvGrading?.profile_details?.summary;
  if (!Array.isArray(summary) || summary.length === 0) {
    return false;
  }
  const first = summary[0];
  if (typeof first !== "string") {
    return true;
  }
  return !first.includes("Initial CV analysis completed");
}

export function buildPipelineStatusResponse(
  app: PipelineApplicationShape,
  scenario: PipelineScenarioShape,
  grading: PipelineGradingShape | null,
  slot: PipelineSlotShape | null
): ApplicationPipelineStatus {
  return {
    applicationId: String(app._id),
    stages: {
      submitted: true,
      parsed: hasParsedResume(app),
      graded: hasGradedCv(app),
      scenario: scenario.scenarioId !== null,
      linked: scenario.aiInterviewLink !== null,
    },
    scenarioId: scenario.scenarioId,
    aiInterviewLink: scenario.aiInterviewLink,
    grading: grading
      ? { state: grading.state, progress: grading.progress }
      : null,
    scenarioSlot: slot
      ? {
          status: slot.status,
          requestKey: slot.requestKey,
          scenarioId:
            slot.status === "ready" ? (slot.scenarioId ?? null) : undefined,
          error: slot.status === "failed" ? (slot.error ?? null) : undefined,
        }
      : null,
  };
}
