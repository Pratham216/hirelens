export interface InterviewScenarioLike {
  jobId?: unknown;
  JobApplicationId?: unknown;
  ScenarioId?: string | null;
  SessionId?: Array<{
    id?: string | null;
    endedAt?: unknown;
    evaluation?: unknown;
    improvement?: unknown;
    recording_url?: unknown;
  }> | null;
}

export interface InterviewStatusResult {
  interviewCompleted: boolean;
  sessionId: string | null;
  scenarioId: string | null;
}

export const hasSessionEvaluation = (session: {
  endedAt?: unknown;
  evaluation?: unknown;
  improvement?: unknown;
  recording_url?: unknown;
}): boolean =>
  !!(
    session.endedAt &&
    (session.evaluation || session.improvement || session.recording_url)
  );

const scenarioMatchesJob = (
  scenario: InterviewScenarioLike,
  jobId: string,
  applicationId: string
): boolean =>
  scenario.jobId?.toString() === jobId.toString() ||
  scenario.JobApplicationId?.toString() === applicationId.toString();

export const findMatchingScenario = (
  userScenarios: InterviewScenarioLike[],
  jobId: string,
  applicationId: string
): InterviewScenarioLike | undefined =>
  userScenarios.find((scenario) =>
    scenarioMatchesJob(scenario, jobId, applicationId)
  );

export const getInterviewStatus = (
  matchingScenario: InterviewScenarioLike | undefined
): InterviewStatusResult => {
  const result: InterviewStatusResult = {
    interviewCompleted: false,
    sessionId: null,
    scenarioId: matchingScenario?.ScenarioId || null,
  };

  if (!matchingScenario?.SessionId?.length) {
    return result;
  }

  const completedSessions = matchingScenario.SessionId.filter(
    hasSessionEvaluation
  ).sort((a, b) => {
    const aTime = new Date(
      (a.endedAt as string | number | Date) || 0
    ).getTime();
    const bTime = new Date(
      (b.endedAt as string | number | Date) || 0
    ).getTime();
    return bTime - aTime;
  });

  if (completedSessions.length > 0) {
    result.interviewCompleted = true;
    result.sessionId = completedSessions[0].id || null;
  }

  return result;
};
