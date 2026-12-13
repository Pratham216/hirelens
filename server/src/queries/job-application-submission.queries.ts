import {
  findMatchingScenario,
  getInterviewStatus,
} from "@utils/interview-status.util";
import type mongoose from "mongoose";

import { normalizeEmailLower } from "../utils/normalize-email-lower.util";
import { findDuplicateApplicationRow } from "./job-application.queries";
import { findJobDescriptionByIdAndUpdate, findJobLeanById } from "./job-description.queries";

interface DuplicateScenarioData {
  jobId?: mongoose.Types.ObjectId | { toString(): string } | null;
  JobApplicationId?: mongoose.Types.ObjectId | { toString(): string } | null;
  ScenarioId?: string;
  SessionId?: Array<{
    id?: string;
    endedAt?: string;
    evaluation?: unknown;
    improvement?: unknown;
    recording_url?: string;
  }>;
}

export interface DuplicatePayload {
  duplicate: boolean;
  applicationDate?: Date;
  aiInterviewEnabled: boolean;
  interviewCompleted: boolean;
  scenarioId: string | null;
  sessionId: string | null;
  isBulkUpload?: boolean;
  canMerge?: boolean;
}

const fetchAiInterviewEnabled = async (jobId: string): Promise<boolean> => {
  const jobDescription = await findJobLeanById(jobId).lean<{
    aiInterviewEnabled?: boolean;
  } | null>();
  if (!jobDescription) {
    return false;
  }
  return false;
};

const buildDuplicatePayload = async (
  existingApplication: {
    _id: { toString(): string };
    createdAt?: Date;
    isBulkUploadApplication?: boolean;
    candidateUserId?: unknown;
  },
  jobId: string
): Promise<DuplicatePayload> => {
  const aiInterviewEnabled = await fetchAiInterviewEnabled(jobId);
  const userScenarios: DuplicateScenarioData[] = [];

  const matchingScenario = findMatchingScenario(
    userScenarios,
    jobId,
    existingApplication._id.toString()
  );

  const interviewStatus = getInterviewStatus(matchingScenario);

  const isBulkUpload = existingApplication.isBulkUploadApplication === true;

  const canMerge = isBulkUpload;

  return {
    duplicate: true,
    applicationDate: existingApplication.createdAt,
    aiInterviewEnabled,
    ...interviewStatus,
    isBulkUpload,
    canMerge,
  };
};

export async function checkDuplicateApplication(
  jobId: string,
  email: string
): Promise<DuplicatePayload | null> {
  const sanitizedEmail = normalizeEmailLower(email);

  const existingApplication = await findDuplicateApplicationRow(
    jobId,
    sanitizedEmail
  );

  if (!existingApplication) {
    return null;
  }

  const duplicateData = await buildDuplicatePayload(
    existingApplication,
    jobId
  );

  return duplicateData;
}

export function setJobSalaryVisibility(
  jobId: string,
  shouldSalaryVisible: boolean
) {
  return findJobDescriptionByIdAndUpdate(
    jobId,
    { $set: { should_salary_visible: shouldSalaryVisible } },
    { new: true }
  );
}
