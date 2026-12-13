import { findCompanyClientAccount } from "@queries/client-portal-account.queries";
import { findJobLeanById } from "@queries/job-description.queries";
import { findOrganisationLeanById } from "@queries/organisation.queries";
import {
  createRecruiterUser,
  findUserLeanByEmail,
} from "@queries/user.queries";
import {
  createUserHrProfile,
  findUserHrByUserId,
  saveUserHrWithCompanyGuard,
} from "@queries/user-hr.queries";
import { buildCredentialsForJob } from "../../utils/build-client-credentials.util";

async function syncExistingClientUserHr(params: {
  existingUserId: unknown;
  profileName: string;
  profileIndex: number | null;
  profileId: string | null;
  organisationId: unknown;
}): Promise<void> {
  const {
    existingUserId,
    profileName,
    profileIndex,
    profileId,
    organisationId,
  } = params;
  const existingUserHr = await findUserHrByUserId(existingUserId);
  if (
    !existingUserHr ||
    String(existingUserHr.organisationId) !== String(organisationId)
  ) {
    return;
  }

  let needsSave = false;
  if (existingUserHr.role !== "client") {
    existingUserHr.role = "client";
    needsSave = true;
  }
  if (existingUserHr.clientProfileId !== profileId) {
    existingUserHr.clientProfileId = profileId;
    needsSave = true;
  }
  if (existingUserHr.clientProfileName !== profileName) {
    existingUserHr.clientProfileName = profileName;
    existingUserHr.set("clientProfileIndex", profileIndex);
    needsSave = true;
  } else if (
    existingUserHr.clientProfileIndex !== profileIndex &&
    profileIndex !== null
  ) {
    existingUserHr.set("clientProfileIndex", profileIndex);
    needsSave = true;
  }
  if (needsSave) {
    await saveUserHrWithCompanyGuard(existingUserHr);
  }
}

export async function ensureClientUserExists(jobId: string): Promise<void> {
  const job = await findJobLeanById(jobId);
  if (!job?.organisationId) {
    return;
  }

  const organisation = await findOrganisationLeanById(job.organisationId);
  if (!organisation) {
    return;
  }

  const resolved = await buildCredentialsForJob(organisation, job);
  if (!resolved) {
    return;
  }

  const { email, password, profileName, profileIndex, profileId } = resolved;
  if (!profileId) {
    return Promise.reject(
      new Error(
        "Company profile requires a stable ID before creating a client account"
      )
    );
  }

  const companyAccount = await findCompanyClientAccount({
    organisationId: organisation._id,
    profileId,
    preferredEmail: email,
  });
  const existingUserId =
    companyAccount?.userId ?? (await findUserLeanByEmail(email))?._id;
  if (existingUserId) {
    await syncExistingClientUserHr({
      existingUserId,
      profileName,
      profileIndex,
      profileId,
      organisationId: organisation._id,
    });
    return;
  }

  const newUser = await createRecruiterUser({
    email,
    password,
    is_verified: true,
  });

  await createUserHrProfile({
    userId: newUser._id,
    organisationId: organisation._id,
    firstName: "HR",
    lastName: profileName,
    role: "client",
    clientProfileId: profileId,
    clientProfileName: profileName,
    clientProfileIndex: profileIndex,
    clientOrganisationIds: [],
  });
}
