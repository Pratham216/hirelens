import { saveDocument } from "@queries/cross-model/transactions.queries";
import {
  findTransferDedupeRows,
  findTransferTargetUser,
  type TransferApplicationLean,
} from "@queries/job-application-transfer.queries";
import type { JobDescriptionHydrated } from "@queries/job-description.queries";
import { isSameOrganisationId } from "@queries/organisation.queries";
import { findUserHrOrgId } from "@queries/user-hr.queries";
import type mongoose from "mongoose";
import type { OrganisationProfileFields } from "../../types/organisation-profile-fields.type";

import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { cloneAndSaveApplications } from "./transfer-applications.service";
import {
  getOrCreateClonedJob,
  recordTransferHistory,
} from "./transfer-clone.service";
import {
  getExistingTargetSets,
  shouldCopyApplication,
} from "./transfer-dedupe.service";
import {
  copyFavoriteCandidates,
  parseRangeIndices,
  type TransferDetails,
  type TransferTarget,
} from "./transfer-targets.service";

type TransferJobDoc = JobDescriptionHydrated;

export async function transferToSingleTarget(
  originalJob: TransferJobDoc,
  originalApplications: TransferApplicationLean[],
  transferringUserName: string,
  loggedInEmail: string,
  loggedInUserId: string | undefined,
  target: TransferTarget,
  senderFavEmails: Set<string>,
  sourceCompanyProfile: OrganisationProfileFields | null
): Promise<TransferDetails | null> {
  const targetInfo = await findTransferTargetUser(target.email);
  if (!targetInfo) {
    return null;
  }
  const { targetUser, targetUserHr } = targetInfo;

  const callerOrgId = await findUserHrOrgId(loggedInUserId);
  if (!isSameOrganisationId(callerOrgId, targetUserHr.organisationId)) {
    return null;
  }

  const range = parseRangeIndices(target);
  if (!range) {
    return null;
  }
  const { startIdx, endIdx } = range;

  const targetJob = await getOrCreateClonedJob(
    originalJob,
    targetUser._id,
    targetUserHr.organisationId as mongoose.Types.ObjectId,
    transferringUserName,
    loggedInEmail,
    loggedInUserId,
    sourceCompanyProfile
  );

  const targetJobApplications = await findTransferDedupeRows(targetJob._id);

  const allocatedEmailsForTarget = new Set<string>();
  const existingSets = getExistingTargetSets(targetJobApplications);
  const appsRequested = originalApplications.slice(startIdx, endIdx);
  const appsToCopy = appsRequested.filter((app) =>
    shouldCopyApplication(app, existingSets, allocatedEmailsForTarget)
  );

  const photoSkippedCount = appsRequested.length - appsToCopy.length;

  for (const app of appsToCopy) {
    if (app.email) {
      const normalized = normalizeEmailLower(app.email);
      if (normalized) {
        allocatedEmailsForTarget.add(normalized);
      }
    }
  }

  const clonedAppIds = await cloneAndSaveApplications(
    appsToCopy,
    targetJob._id as mongoose.Types.ObjectId,
    targetUserHr.organisationId as mongoose.Types.ObjectId | null,
    loggedInUserId || ""
  );

  if (clonedAppIds.length > 0) {
    targetJob.applied_applications = [
      ...targetJob.applied_applications,
      ...clonedAppIds,
    ];
    await saveDocument(targetJob);
  }

  const raceBouncedCount = appsToCopy.length - clonedAppIds.length;
  const alreadyPresentCount = photoSkippedCount + raceBouncedCount;

  const targetName = `${targetUserHr.firstName} ${targetUserHr.lastName}`;

  await copyFavoriteCandidates(
    targetUser._id,
    targetJob._id as mongoose.Types.ObjectId,
    appsRequested,
    senderFavEmails
  );

  recordTransferHistory(
    originalJob,
    targetUser._id as mongoose.Types.ObjectId,
    targetUser.email,
    targetName,
    clonedAppIds.length
  );

  return {
    targetEmail: targetUser.email,
    targetName,
    copiedCount: clonedAppIds.length,
    alreadyPresentCount,
  };
}
