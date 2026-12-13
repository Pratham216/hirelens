import type { TransferFavoriteCopyOp } from "@queries/engagement-favorites.queries";
import {
  findTransferFavoriteRows,
  type TransferApplicationLean,
  upsertTransferFavoriteCandidates,
} from "@queries/job-application-transfer.queries";
import type mongoose from "mongoose";
import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";

export interface TransferTarget {
  email: string;
  name: string;
  count: number;
  rangeFrom?: number;
  rangeTo?: number;
}

export interface TransferDetails {
  targetEmail: string;
  targetName: string;
  copiedCount: number;
  alreadyPresentCount: number;
}

export function parseRangeIndices(
  target: TransferTarget
): { startIdx: number; endIdx: number } | null {
  const { count, rangeFrom, rangeTo } = target;
  let startIdx = 0;
  let endIdx = count;
  if (typeof rangeFrom === "number" && typeof rangeTo === "number") {
    startIdx = Math.max(0, rangeFrom - 1);
    endIdx = Math.max(startIdx, rangeTo);
  }
  const requestedCount = endIdx - startIdx;
  if (requestedCount <= 0) {
    return null;
  }
  return { startIdx, endIdx };
}

export async function copyFavoriteCandidates(
  targetUserId: mongoose.Types.ObjectId,
  targetJobId: mongoose.Types.ObjectId,
  appsRequested: TransferApplicationLean[],
  senderFavEmails: Set<string>
): Promise<void> {
  if (senderFavEmails.size === 0) {
    return;
  }

  const targetJobApplicationsLatest =
    await findTransferFavoriteRows(targetJobId);

  const emailToTargetAppId = new Map<string, mongoose.Types.ObjectId>();
  for (const app of targetJobApplicationsLatest) {
    if (app.email) {
      emailToTargetAppId.set(
        normalizeEmailLower(app.email),
        app._id as mongoose.Types.ObjectId
      );
    }
  }

  const ops: TransferFavoriteCopyOp[] = [];

  for (const app of appsRequested) {
    if (!app.email) {
      continue;
    }
    const lowerEmail = normalizeEmailLower(app.email);
    if (!senderFavEmails.has(lowerEmail)) {
      continue;
    }
    const targetAppId = emailToTargetAppId.get(lowerEmail);
    if (!targetAppId) {
      continue;
    }
    ops.push({
      recruiterId: targetUserId,
      email: lowerEmail,
      candidateId: targetAppId,
    });
  }

  await upsertTransferFavoriteCandidates(ops);
}
