import { randomBytes } from "node:crypto";
import {
  clearClientProfileFields,
  findAdminOrgById,
  findJobsByAuthorId,
  moveUserAndJobsAtomically,
  setUserPasswordById,
  setUserVerified,
  updateUserHrRole,
} from "@queries/org-admin.queries";
import {
  checkUserEmailExists,
  createRecruiterUser,
} from "@queries/user.queries";
import {
  createUserHrProfile,
  findUserHrByUserId,
} from "@queries/user-hr.queries";
import { planCompanyMove } from "./company-move-plan.util";

export async function moveUserToOrg(
  userId: string,
  targetOrganisationId: string,
  moveJobs: boolean
) {
  const [target, hr] = await Promise.all([
    findAdminOrgById(targetOrganisationId),
    findUserHrByUserId(userId),
  ]);
  if (!(target && hr?.organisationId)) {
    return null;
  }
  const source = await findAdminOrgById(hr.organisationId);
  if (!source) {
    return null;
  }
  const clientCompany =
    hr.role === "client"
      ? planCompanyMove(source, target, {
          profileId: hr.clientProfileId,
          profileName: hr.clientProfileName,
        })
      : null;
  if (hr.role === "client" && !clientCompany) {
    return {
      moved: false as const,
      reason: "Client company cannot be mapped uniquely to the destination.",
    };
  }
  const jobs = moveJobs ? await findJobsByAuthorId(userId) : [];
  const sourceOrgs = await Promise.all(
    jobs.map((job) =>
      String(job.organisationId) === String(hr.organisationId)
        ? Promise.resolve(source)
        : findAdminOrgById(job.organisationId)
    )
  );
  const companies = jobs.map((job, index) =>
    sourceOrgs[index]
      ? planCompanyMove(sourceOrgs[index], target, {
          profileId: job.organizationProfileId,
          profileName: job.organizationProfileName,
        })
      : null
  );
  if (companies.some((company) => !company)) {
    return {
      moved: false as const,
      reason:
        "One or more job companies cannot be mapped uniquely to the destination.",
    };
  }
  const mappedJobs = jobs.flatMap((job, index) => {
    const company = companies[index];
    return company
      ? [
          {
            id: job._id,
            sourceOrgId: job.organisationId,
            expectedProfileId: job.organizationProfileId,
            company,
          },
        ]
      : [];
  });
  try {
    const result = await moveUserAndJobsAtomically({
      userId,
      sourceOrgId: hr.organisationId,
      targetOrgId: targetOrganisationId,
      expectedClientProfileId: hr.clientProfileId,
      clientCompany,
      jobs: mappedJobs,
    });
    return {
      moved: true as const,
      userId,
      targetOrganisationId,
      moveJobs,
      ...result,
    };
  } catch {
    return {
      moved: false as const,
      reason: "Move failed or records changed; no changes were committed.",
    };
  }
}

export async function setUserRole(userId: string, role: string) {
  await updateUserHrRole(userId, role);
  return { userId, role };
}

export async function createOrgUser(args: {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  organisationId: string;
  role?: string;
}) {
  const target = await findAdminOrgById(args.organisationId);
  if (!target) {
    return null;
  }
  if (await checkUserEmailExists(args.email)) {
    return { created: false as const, reason: "Email already exists" };
  }
  const user = await createRecruiterUser({
    email: args.email,
    password: args.password,
  });
  if (!user) {
    return { created: false as const, reason: "User creation failed" };
  }
  await createUserHrProfile({
    userId: user._id,
    organisationId: args.organisationId,
    firstName: args.firstName,
    lastName: args.lastName || "",
    role: args.role || "recruiter",
  });
  return { created: true as const, userId: String(user._id) };
}

export async function setUserActive(userId: string, isActive: boolean) {
  await setUserVerified(userId, isActive);
  return { userId, isActive };
}

export async function detachClientUser(userId: string) {
  await clearClientProfileFields(userId);
  return { userId, detached: true as const };
}

export function generateClientPassword(): string {
  return `c-${randomBytes(9).toString("base64url")}`;
}

export async function resetClientPassword(userId: string) {
  const password = generateClientPassword();
  await setUserPasswordById(userId, password);
  return { userId, password };
}
