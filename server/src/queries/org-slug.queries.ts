import mongoose from "mongoose";
import { Organisation } from "../model/organisation.model";
import { User } from "../model/user.model";
import { UserHr } from "../model/user-hr.model";

export interface OrgClientLogin {
  userId: string;
  profileId: string | null;
  email: string;
  passwordHash: string | null;
  profileName: string;
}

export function findOrgForSlugChange(orgId: unknown) {
  return Organisation.findById(
    orgId,
    "_id organization_name slug previousSlugs organizationProfiles"
  ).lean();
}

export async function findSlugOwnerId(
  slug: string,
  excludeId: unknown
): Promise<string | null> {
  const row = await Organisation.findOne(
    {
      _id: { $ne: excludeId },
      $or: [{ slug }, { previousSlugs: slug }],
    },
    "_id"
  ).lean();
  return row ? String(row._id) : null;
}

export async function findOrgClientLogins(
  orgId: unknown,
  company?: { profileId: string; profileName: string }
): Promise<OrgClientLogin[]> {
  const filter: Record<string, unknown> = {
    organisationId: orgId,
    role: "client",
  };
  if (company) {
    filter.$or = [
      { clientProfileId: company.profileId },
      {
        clientProfileId: { $in: [null, ""] },
        clientProfileName: company.profileName,
      },
    ];
  }
  const hrs = await UserHr.find(
    filter,
    "userId clientProfileId clientProfileName lastName"
  )
    .sort({ _id: 1 })
    .lean();
  const users = await User.find(
    { _id: { $in: hrs.map((hr) => hr.userId) } },
    "email password"
  ).lean();
  const byId = new Map(users.map((user) => [String(user._id), user]));
  return hrs.flatMap((hr) => {
    const user = byId.get(String(hr.userId));
    if (!(typeof user?.email === "string" && user.email)) {
      return [];
    }
    const profileName = [hr.clientProfileName, hr.lastName].find(
      (name): name is string => typeof name === "string" && name.trim() !== ""
    );
    return [
      {
        userId: String(user._id),
        profileId:
          typeof hr.clientProfileId === "string" && hr.clientProfileId
            ? hr.clientProfileId
            : null,
        email: user.email,
        passwordHash: typeof user.password === "string" ? user.password : null,
        profileName: profileName?.trim() ?? "",
      },
    ];
  });
}

export async function findTakenEmails(emails: string[]): Promise<Set<string>> {
  if (emails.length === 0) {
    return new Set();
  }
  const rows = await User.find({ email: { $in: emails } }, "email").lean();
  return new Set(rows.map((row) => String(row.email).toLowerCase()));
}

export interface LoginRewrite {
  userId: string;
  fromEmail: string;
  toEmail: string;
  passwordHash: string | null;
}

async function commitWithLoginRewrites(
  guard: (session: mongoose.ClientSession) => Promise<boolean>,
  guardMessage: string,
  rewrites: LoginRewrite[]
): Promise<void> {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      if (!(await guard(session))) {
        return Promise.reject(new Error(guardMessage));
      }
      for (const rewrite of rewrites) {
        const set: Record<string, unknown> = { email: rewrite.toEmail };
        if (rewrite.passwordHash) {
          set.password = rewrite.passwordHash;
        }
        const user = await User.updateOne(
          { _id: rewrite.userId, email: rewrite.fromEmail },
          { $set: set },
          { session }
        );
        if (user.matchedCount !== 1) {
          return Promise.reject(
            new Error(
              `Login ${rewrite.fromEmail} changed; reload and try again`
            )
          );
        }
      }
    });
  } finally {
    await session.endSession();
  }
}

export function commitOrgSlugChange(input: {
  orgId: string;
  oldSlug: string | null;
  newSlug: string;
  previousSlugs: string[];
  rewrites: LoginRewrite[];
}): Promise<void> {
  return commitWithLoginRewrites(
    async (session) => {
      const org = await Organisation.updateOne(
        { _id: input.orgId, slug: input.oldSlug },
        { $set: { slug: input.newSlug, previousSlugs: input.previousSlugs } },
        { session }
      );
      return org.matchedCount === 1;
    },
    "The organisation slug changed; reload and try again",
    input.rewrites
  );
}

export function commitCompanyWebsiteChange(input: {
  orgId: string;
  profileId: string;
  oldWebsite: string | null;
  newWebsite: string;
  rewrites: LoginRewrite[];
}): Promise<void> {
  return commitWithLoginRewrites(
    async (session) => {
      const org = await Organisation.updateOne(
        {
          _id: input.orgId,
          organizationProfiles: {
            $elemMatch: {
              profileId: input.profileId,
              website: input.oldWebsite,
            },
          },
        },
        { $set: { "organizationProfiles.$.website": input.newWebsite } },
        { session }
      );
      return org.matchedCount === 1;
    },
    "The company website changed; reload and try again",
    input.rewrites
  );
}

export function commitCompanySlugChange(input: {
  orgId: string;
  profileId: string;
  oldPortalSlug: string | null;
  newSlug: string;
  rewrites: LoginRewrite[];
}): Promise<void> {
  return commitWithLoginRewrites(
    async (session) => {
      const org = await Organisation.updateOne(
        {
          _id: input.orgId,
          organizationProfiles: {
            $elemMatch: {
              profileId: input.profileId,
              portalSlug: input.oldPortalSlug,
            },
          },
        },
        {
          $set: {
            "organizationProfiles.$.portalSlug": input.newSlug,
            "organizationProfiles.$.slug": input.newSlug,
          },
          $inc: { companyReferenceVersion: 1 },
        },
        { session }
      );
      return org.matchedCount === 1;
    },
    "The company slug changed; reload and try again",
    input.rewrites
  );
}
