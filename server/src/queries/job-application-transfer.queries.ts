import { normalizeEmailLower } from "../utils/normalize-email-lower.util";
import {
  copyTransferFavoriteCandidates,
  findFavoriteEmailsForRecruiters,
  type TransferFavoriteCopyOp,
} from "./engagement-favorites.queries";
import { findOrganisationTeammateUserIds } from "./helpers/organisation-teammates.helper";
import {
  findTransferDedupeRowsByJobId,
  findTransferFavoriteRowsByJobId,
  findTransferSourceRowsByJobId,
} from "./job-application.queries";
import { findRecruiterEmailsByIds, findUserLeanByEmail } from "./user.queries";
import {
  findUserHrBasicsByUserIds,
  findUserHrLeanByUserId,
} from "./user-hr.queries";

export interface TransferEligibleUserRow {
  userId: string;
  email: string;
  name: string;
}

export interface TransferApplicationLean {
  _id?: unknown;
  email?: string;
  resume?: unknown;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  candidateUserId?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
}

export interface TransferTargetUser {
  targetUser: NonNullable<Awaited<ReturnType<typeof findUserLeanByEmail>>>;
  targetUserHr: NonNullable<Awaited<ReturnType<typeof findUserHrLeanByUserId>>>;
}

export async function findTransferEligibleUsers(
  loggedInUserId: string
): Promise<TransferEligibleUserRow[]> {
  const teammateIds = await findOrganisationTeammateUserIds(loggedInUserId);
  const peerIds = teammateIds.filter(
    (id) => id.toString() !== String(loggedInUserId)
  );
  const users = await findRecruiterEmailsByIds(peerIds);
  const present = users.filter((u) => u.email);
  const hrs = await findUserHrBasicsByUserIds(present.map((u) => u._id));

  return present.map((u) => {
    const hr = hrs.find((h) => h.userId.toString() === u._id.toString());
    return {
      userId: u._id.toString(),
      email: u.email as string,
      name: hr
        ? `${hr.firstName} ${hr.lastName}`
        : ((u.email as string) || "").split("@")[0],
    };
  });
}

export async function findSenderFavoriteEmails(
  loggedInUserId: string | undefined
): Promise<Set<string>> {
  if (!loggedInUserId) {
    return new Set<string>();
  }
  const emails = await findFavoriteEmailsForRecruiters([loggedInUserId]);
  return new Set(emails.map((e) => normalizeEmailLower(e)));
}

export async function findTransferSourceApplications(
  jobId: string
): Promise<TransferApplicationLean[]> {
  const applications =
    await findTransferSourceRowsByJobId(jobId).lean<
      TransferApplicationLean[]
    >();
  return applications;
}

export async function findTransferTargetUser(
  email: string
): Promise<TransferTargetUser | null> {
  const targetUser = await findUserLeanByEmail(email);
  if (!targetUser) {
    return null;
  }
  const targetUserHr = await findUserHrLeanByUserId(targetUser._id);
  if (!targetUserHr) {
    return null;
  }
  return { targetUser, targetUserHr };
}

export async function findTransferDedupeRows(
  targetJobId: unknown
): Promise<TransferApplicationLean[]> {
  const applications =
    await findTransferDedupeRowsByJobId(targetJobId).lean<
      TransferApplicationLean[]
    >();
  return applications;
}

export async function findTransferFavoriteRows(
  targetJobId: unknown
): Promise<TransferApplicationLean[]> {
  const applications =
    await findTransferFavoriteRowsByJobId(targetJobId).lean<
      TransferApplicationLean[]
    >();
  return applications;
}

export async function upsertTransferFavoriteCandidates(
  ops: TransferFavoriteCopyOp[]
): Promise<void> {
  await copyTransferFavoriteCandidates(ops);
}
