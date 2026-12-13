import mongoose from "mongoose";
import { FavoriteCandidate } from "../model/favorite-candidate.model";
import { normalizeEmailLower } from "../utils/normalize-email-lower.util";
import {
  findApplicationEmailById,
  findApplicationIdByEmail,
} from "./job-application.queries";

interface ResolvedFavoriteIdentifiers {
  email: string;
  candidateId?: mongoose.Types.ObjectId;
}

async function resolveFavoriteIdentifiers(
  idOrEmail: string
): Promise<ResolvedFavoriteIdentifiers> {
  if (mongoose.Types.ObjectId.isValid(idOrEmail)) {
    const candidateId = new mongoose.Types.ObjectId(idOrEmail);
    const application = await findApplicationEmailById(candidateId);
    return {
      email: normalizeEmailLower(application?.email),
      candidateId,
    };
  }
  const normalizedEmail = normalizeEmailLower(idOrEmail);
  const application = await findApplicationIdByEmail(normalizedEmail);
  return {
    email: normalizedEmail,
    candidateId: application
      ? (application._id as mongoose.Types.ObjectId)
      : undefined,
  };
}

function buildFavoriteKeys(
  favorites: Array<{
    email?: string | null;
    candidateId?: { toString(): string } | null;
  }>
): string[] {
  const keys = favorites.flatMap((fav) => {
    const result: string[] = [];
    if (fav.email) {
      result.push(fav.email);
      result.push(normalizeEmailLower(fav.email));
    }
    if (fav.candidateId) {
      result.push(fav.candidateId.toString());
    }
    return result;
  });
  return Array.from(new Set(keys));
}

export async function findFavoriteKeysForRecruiter(
  recruiterId: string
): Promise<string[]> {
  const favorites = await FavoriteCandidate.find(
    { recruiterId },
    "email candidateId",
    { lean: true }
  );
  return buildFavoriteKeys(favorites);
}

export async function toggleFavoriteForRecruiter(params: {
  recruiterId: string;
  idOrEmail: string;
  favorite?: boolean;
}): Promise<{ added: boolean; idOrEmail: string }> {
  const { recruiterId, idOrEmail, favorite: desiredFavorite } = params;

  const { email, candidateId } = await resolveFavoriteIdentifiers(idOrEmail);

  const normalizedEmail = normalizeEmailLower(email);
  const existing = normalizedEmail
    ? await FavoriteCandidate.findOne({
        recruiterId,
        $or: [{ emailLower: normalizedEmail }, { email: normalizedEmail }],
      })
    : await FavoriteCandidate.findOne({
        recruiterId,
        candidateId,
      });

  const shouldFavorite =
    typeof desiredFavorite === "boolean" ? desiredFavorite : !existing;

  let added: boolean;
  if (shouldFavorite) {
    if (!existing) {
      await FavoriteCandidate.create({
        recruiterId,
        email: normalizedEmail,
        emailLower: normalizedEmail,
        candidateId,
      });
    }
    added = true;
  } else {
    await deleteFavoritesForRecruiter(
      recruiterId,
      normalizedEmail,
      candidateId
    );
    added = false;
  }

  return { added, idOrEmail };
}

async function deleteFavoritesForRecruiter(
  recruiterId: string,
  email: string,
  candidateId?: mongoose.Types.ObjectId
): Promise<{ deletedCount: number }> {
  const normalizedEmail = normalizeEmailLower(email);
  const orClause: Record<string, unknown>[] = [];
  if (normalizedEmail) {
    orClause.push({
      $or: [{ emailLower: normalizedEmail }, { email: normalizedEmail }],
    });
  }
  if (candidateId) {
    orClause.push({ candidateId });
  }
  if (orClause.length === 0) {
    return { deletedCount: 0 };
  }
  const result = await FavoriteCandidate.deleteMany({
    recruiterId,
    $or: orClause,
  });
  return { deletedCount: result.deletedCount ?? 0 };
}

export interface TransferFavoriteCopyOp {
  recruiterId: mongoose.Types.ObjectId;
  email: string;
  candidateId: mongoose.Types.ObjectId;
}

export async function copyTransferFavoriteCandidates(
  ops: TransferFavoriteCopyOp[]
): Promise<void> {
  if (ops.length === 0) {
    return;
  }
  await FavoriteCandidate.bulkWrite(
    ops.map((op) => {
      const emailLower = normalizeEmailLower(op.email) || op.email;
      return {
        updateOne: {
          filter: {
            recruiterId: op.recruiterId,
            $or: [{ emailLower }, { email: op.email }],
          },
          update: {
            $set: { candidateId: op.candidateId, emailLower },
            $setOnInsert: { email: op.email },
          },
          upsert: true,
        },
      };
    }),
    { ordered: false }
  );
}

export async function findFavoritedRecruiterIdsForEmail(
  ownerIds: Array<string | mongoose.Types.ObjectId>,
  emailLower: string
): Promise<string[]> {
  if (ownerIds.length === 0) {
    return [];
  }
  const favorites = await FavoriteCandidate.find(
    {
      recruiterId: { $in: ownerIds },
      $or: [{ emailLower }, { email: emailLower }],
    },
    "recruiterId",
    { lean: true }
  );
  return favorites
    .map((f) => f.recruiterId?.toString())
    .filter((id): id is string => Boolean(id));
}

export async function findFavoriteEmailsForRecruiters(
  recruiterIds: Array<string | mongoose.Types.ObjectId>
): Promise<string[]> {
  const favorites = await FavoriteCandidate.find(
    {
      recruiterId: { $in: recruiterIds },
    },
    "email",
    { lean: true }
  );
  return Array.from(
    new Set(
      favorites
        .map((f) => normalizeEmailLower(f.email))
        .filter(
          (e): e is string => typeof e === "string" && e.trim().length > 0
        )
    )
  );
}

export async function findFavoritedOwnerIdsByEmail(
  normalizedEmails: string[],
  recruiterUserIds: Array<{ toString(): string }>
): Promise<Map<string, Set<string>>> {
  const favorites = await FavoriteCandidate.find(
    {
      recruiterId: { $in: recruiterUserIds },
      $or: [
        { emailLower: { $in: normalizedEmails } },
        { email: { $in: normalizedEmails } },
      ],
    },
    "email recruiterId",
    { lean: true }
  );
  const map = new Map<string, Set<string>>();
  for (const fav of favorites) {
    const email = normalizeEmailLower(fav.email);
    const ownerId = fav.recruiterId?.toString();
    if (!(email && ownerId)) {
      continue;
    }
    const set = map.get(email) ?? new Set<string>();
    set.add(ownerId);
    map.set(email, set);
  }
  return map;
}
