import mongoose from "mongoose";
import { JobDescription } from "../model/job-description.model";
import { Organisation } from "../model/organisation.model";
import { UserHr } from "../model/user-hr.model";

export interface CompanyDetailsCommit {
  orgId: string;
  profileId: string;
  oldName: string | null;
  set: Record<string, string | null>;
  rename: string | null;
}

export async function commitCompanyDetails(
  input: CompanyDetailsCommit
): Promise<void> {
  const fields: Record<string, string | null> = {};
  for (const [key, value] of Object.entries(input.set)) {
    fields[`organizationProfiles.$.${key}`] = value;
  }
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const org = await Organisation.updateOne(
        {
          _id: input.orgId,
          organizationProfiles: {
            $elemMatch: {
              profileId: input.profileId,
              organization_name: input.oldName,
            },
          },
        },
        { $set: fields, $inc: { companyReferenceVersion: 1 } },
        { session }
      );
      if (org.matchedCount !== 1) {
        return Promise.reject(
          new Error("The company changed; reload and try again")
        );
      }
      if (!input.rename) {
        return;
      }
      await UserHr.updateMany(
        {
          organisationId: input.orgId,
          role: "client",
          clientProfileId: input.profileId,
        },
        { $set: { clientProfileName: input.rename } },
        { session }
      );
      await JobDescription.updateMany(
        {
          organisationId: input.orgId,
          organizationProfileId: input.profileId,
        },
        { $set: { organizationProfileName: input.rename } },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
}
