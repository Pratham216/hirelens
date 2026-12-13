import mongoose from "mongoose";
import { Organisation } from "../model/organisation.model";
import { UserHr } from "../model/user-hr.model";

export function findUserHrByUserId(userId: unknown) {
  return UserHr.findOne({ userId });
}

export async function saveUserHrWithCompanyGuard(
  profile: NonNullable<Awaited<ReturnType<typeof findUserHrByUserId>>>
) {
  if (profile.role !== "client") {
    return await profile.save();
  }
  return await mongoose.connection.transaction(async (session) => {
    const lock = await Organisation.updateOne(
      {
        _id: profile.organisationId,
        ...(profile.clientProfileId
          ? { "organizationProfiles.profileId": profile.clientProfileId }
          : {}),
      },
      { $inc: { companyReferenceVersion: 1 } },
      { session }
    );
    if (lock.matchedCount !== 1) {
      return Promise.reject(new Error("Company profile no longer exists"));
    }
    return profile.save({ session });
  });
}

export function findUserHrOrgScope(userId: unknown) {
  return UserHr.findOne(
    { userId },
    "organisationId clientOrganisationIds"
  ).lean();
}

export function findUserHrLeanByUserId(
  userId: unknown,
  projection?: Parameters<typeof UserHr.findById>[1]
) {
  return UserHr.findOne({ userId }, projection).lean();
}

export async function findUserHrRole(userId: unknown): Promise<string | null> {
  const hr = await UserHr.findOne({ userId }, "role").lean();
  return hr?.role ?? null;
}

export async function findUserHrOrgId(userId: unknown) {
  const hr = await UserHr.findOne({ userId }, "organisationId").lean();
  return hr?.organisationId ?? null;
}

export function findUserHrClientScope(userId: unknown) {
  return UserHr.findOne(
    { userId },
    "role clientProfileName clientProfileId"
  ).lean();
}

export function findUserHrWithOrgByUserId(userId: unknown) {
  return UserHr.findOne({ userId }).populate("organisationId").lean();
}

export function findUserHrWithOrgDocByUserId(userId: unknown) {
  return UserHr.findOne({ userId }).populate("organisationId");
}

export function findUserHrsWithOrgByUserIds(userIds: unknown[]) {
  return UserHr.find(
    { userId: { $in: userIds } },
    "userId organisationId"
  ).lean();
}

export function findUserHrNamesByUserIds(userIds: unknown[]) {
  return UserHr.find(
    { userId: { $in: userIds } },
    "userId firstName lastName"
  ).lean();
}

export function findUserHrRolesByUserIds(userIds: unknown[]) {
  return UserHr.find({ userId: { $in: userIds } }, "userId role").lean();
}

export function findUserHrBasicsByUserIds(userIds: unknown[]) {
  return UserHr.find({ userId: { $in: userIds } }).lean();
}

export async function findTeammateUserIdsByOrgId(
  organisationId: unknown
): Promise<unknown[]> {
  const teammates = await UserHr.find(
    { organisationId, role: { $nin: ["client"] } },
    "userId"
  ).lean();
  return teammates
    .map((mate) => mate.userId)
    .filter((id): id is NonNullable<typeof id> => Boolean(id?.toString()));
}

export async function findClientUserIds(
  userIds: unknown[]
): Promise<Set<string>> {
  if (userIds.length === 0) {
    return new Set();
  }
  const clientHrs = await UserHr.find(
    { userId: { $in: userIds }, role: "client" },
    "userId"
  ).lean();
  return new Set(
    clientHrs.map((hr) => hr.userId?.toString()).filter(Boolean) as string[]
  );
}

export async function findUserHrFirstName(userId: unknown): Promise<string> {
  const userHr = await UserHr.findOne({ userId }, "firstName").lean();
  return userHr?.firstName || "";
}

export async function isClientHrUser(userId: string): Promise<boolean> {
  return (await findUserHrRole(userId)) === "client";
}

export async function createUserHrProfile(data: {
  userId: unknown;
  organisationId: unknown;
  firstName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  role?: string;
  clientProfileId?: string | null;
  clientProfileName?: string | null;
  clientProfileIndex?: number | null;
  clientOrganisationIds?: unknown[];
}) {
  const profile = new UserHr(data);
  await saveUserHrWithCompanyGuard(profile);
  return profile;
}
