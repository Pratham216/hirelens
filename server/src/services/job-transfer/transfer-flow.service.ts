import { assertCandidateProfileJobOwner } from "@queries/assert-candidate-profile-job-owner.queries";
import { saveDocument } from "@queries/cross-model/transactions.queries";
import {
  findSenderFavoriteEmails,
  findTransferEligibleUsers,
  findTransferSourceApplications,
  type TransferEligibleUserRow,
} from "@queries/job-application-transfer.queries";
import { findJobDocById } from "@queries/job-description.queries";
import { findUserHrLeanByUserId } from "@queries/user-hr.queries";
import { StatusCodes } from "../../constants/status-codes";
import { httpError } from "../../utils/http-error.util";
import { canAccessTransferFeature } from "../agency/can-access-transfer-feature.util";
import { resolveSourceCompanyProfile } from "../agency/resolve-source-company-profile.util";
import { getTransferringUserName } from "./transfer-clone.service";
import { transferToSingleTarget } from "./transfer-single-target.service";
import type {
  TransferDetails,
  TransferTarget,
} from "./transfer-targets.service";

const IMPOSSIBLE_JOB_ID = "000000000000000000000000";

async function assertTransferGate(
  loggedInUserId: string | undefined
): Promise<void> {
  if (loggedInUserId) {
    await findUserHrLeanByUserId(loggedInUserId).orFail();
  }
  const hasAccess = await canAccessTransferFeature(loggedInUserId);
  if (!hasAccess) {
    await findJobDocById(IMPOSSIBLE_JOB_ID).orFail();
  }
}

export async function getTransferEligibleUsersFlow(
  loggedInUserId: string
): Promise<TransferEligibleUserRow[]> {
  await assertTransferGate(loggedInUserId);
  return findTransferEligibleUsers(loggedInUserId);
}

export interface RunTransferFlowInput {
  jobId: string;
  targets: TransferTarget[];
  loggedInEmail: string;
  actorUserId: string;
  actorName: string | undefined;
}

export interface RunTransferFlowResult {
  jobId: string;
  transferDetails: TransferDetails[];
}

export async function runTransferFlow(
  input: RunTransferFlowInput
): Promise<RunTransferFlowResult> {
  const { jobId, targets, loggedInEmail, actorUserId, actorName } = input;

  await assertTransferGate(actorUserId);

  const originalJob = await findJobDocById(jobId).orFail();

  await assertCandidateProfileJobOwner({
    jobId,
    currentUserId: actorUserId,
    jobRef: originalJob,
  });

  const originalApplications = await findTransferSourceApplications(jobId);

  const senderFavEmails = await findSenderFavoriteEmails(actorUserId);

  const transferringUserName = await getTransferringUserName(
    actorUserId,
    actorName
  );

  const sourceCompanyProfile = await resolveSourceCompanyProfile(
    originalJob.organisationId,
    originalJob.organizationProfileIndex,
    originalJob.organizationProfileName,
    originalJob.organizationProfileId
  );
  if (!sourceCompanyProfile) {
    return Promise.reject(
      httpError(
        "The source job company could not be resolved",
        StatusCodes.CONFLICT
      )
    );
  }

  const transferDetailsResult: TransferDetails[] = [];
  for (const target of targets) {
    const details = await transferToSingleTarget(
      originalJob,
      originalApplications,
      transferringUserName,
      loggedInEmail,
      actorUserId,
      target,
      senderFavEmails,
      sourceCompanyProfile
    );
    if (details) {
      transferDetailsResult.push(details);
    }
  }

  await saveDocument(originalJob);

  return { jobId, transferDetails: transferDetailsResult };
}
export async function assertTransferJobIdValid(jobId: unknown): Promise<void> {
  if (!jobId) {
    await findJobDocById(IMPOSSIBLE_JOB_ID).orFail();
  }
}
