import mongoose from "mongoose";
import { User } from "../model/user.model";
import { logger } from "../utils/logger";
import { hashPassword } from "../utils/password.util";
import { nonEmptySet } from "./cross-model/transactions.queries";

export function findRecruiterEmailsByIds(ids: unknown[]) {
  return User.find({ _id: { $in: ids } }, "_id email").lean();
}

export function findUserLeanById(
  id: unknown,
  projection?: Parameters<typeof User.findById>[1]
) {
  return User.findById(id, projection).lean();
}

export function findUserDocById(
  id: unknown,
  projection?: Parameters<typeof User.findById>[1]
) {
  return User.findById(id, projection);
}

export function findUserPublicById(id: unknown) {
  return User.findById(id, "-password -refresh_token").lean();
}

export function findUserLeanByEmail(email: string) {
  return User.findOne({ email }).lean();
}

export async function checkUserEmailExists(email: string): Promise<boolean> {
  return (await User.exists({ email })) !== null;
}

export function findUserByEmailOrId(emailOrId: string) {
  if (typeof emailOrId !== "string" || !emailOrId) {
    return User.findOne({ _id: { $in: [] } });
  }
  const isValidObjectId = mongoose.Types.ObjectId.isValid(emailOrId);
  return User.findOne(
    {
      $or: [
        { email: emailOrId },
        { _id: isValidObjectId ? emailOrId : undefined },
      ],
    },
    "-refresh_token"
  );
}

export function revokeUserSessions(userId: unknown) {
  return User.findByIdAndUpdate(userId, {
    $unset: { refresh_token: 1, active_session_id: 1 },
  });
}

export function findUsersWithRefreshTokens() {
  return User.find(
    { refresh_token: { $exists: true, $nin: [null, ""] } },
    "_id email refresh_token active_session_id"
  )
    .lean()
    .exec();
}

export function endUserSessions(userIds: unknown[], endedSessionId: string) {
  return User.updateMany(
    { _id: { $in: userIds } },
    {
      $unset: { refresh_token: 1 },
      $set: { active_session_id: endedSessionId },
    }
  ).exec();
}

export async function createRecruiterUser(data: {
  email: string;
  password: string;
  is_verified?: boolean;
}) {
  const payload = { ...data, password: await hashPassword(data.password) };
  const user = new User(payload);
  await user.save();
  return user;
}

export function updateRecruiterUserById(
  id: string,
  update: Record<string, unknown>
) {
  const set = nonEmptySet(update);
  if (!set) {
    return null;
  }
  return User.findByIdAndUpdate(id, { $set: set }, { new: true });
}

export function markUserVerifiedById(userId: unknown) {
  return User.findByIdAndUpdate(
    userId,
    { $set: { is_verified: true } },
    { new: true }
  );
}

export function setHrSessionTokens(
  userId: unknown,
  refreshToken: string,
  activeSessionId: string | null
): Promise<void> {
  const update = {
    $set: { refresh_token: refreshToken, active_session_id: activeSessionId },
  };
  return User.updateOne({ _id: userId }, update).then(
    () => undefined,
    (error: unknown) => {
      logger.error("setHrSessionTokens failed", {
        userId: String(userId),
        updateKeys: Object.keys(update.$set),
        error: error instanceof Error ? error.message : String(error),
      });
      return Promise.reject(error);
    }
  );
}
