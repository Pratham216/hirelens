import {
  commitCompanySlugChange,
  findOrgClientLogins,
  findOrgForSlugChange,
  type LoginRewrite,
} from "@queries/org-slug.queries";
import { companySlugFor } from "../../utils/company-slug.util";
import { validateOrgSlug } from "../../utils/org-slug.util";
import { hashPassword } from "../../utils/password.util";
import { usesGeneratedClientPassword } from "./generated-password.util";

export interface CompanySlugLoginChange {
  userId: string;
  profileName: string;
  email: string;
  passwordAction: "regenerated" | "unchanged";
  newPassword: string | null;
}

export interface CompanySlugPlan {
  organisationId: string;
  orgSlug: string | null;
  profileId: string;
  profileName: string;
  currentSlug: string;
  storedSlug: string | null;
  newSlug: string;
  currentPortalPath: string | null;
  newPortalPath: string | null;
  logins: CompanySlugLoginChange[];
  blockers: string[];
  canApply: boolean;
}

const portalPath = (orgSlug: string | null, companySlug: string) =>
  orgSlug && companySlug ? `/client/${orgSlug}/${companySlug}/jobs` : null;

export async function planCompanySlugChange(
  orgId: string,
  profileId: string,
  rawSlug: string
): Promise<CompanySlugPlan | null> {
  const org = await findOrgForSlugChange(orgId);
  const profiles = org?.organizationProfiles ?? [];
  const matches = profiles.filter((profile) => profile.profileId === profileId);
  if (!org || matches.length !== 1) {
    return null;
  }
  const profile = matches[0];
  const profileName = profile.organization_name?.trim() ?? "";
  const orgSlug = org.slug?.trim() || null;
  const currentSlug = companySlugFor(profile);
  const validation = validateOrgSlug(rawSlug);
  const newSlug = validation.ok ? validation.slug : rawSlug.trim();
  const blockers: string[] = validation.ok ? [] : [validation.reason];
  if (validation.ok && newSlug === currentSlug) {
    blockers.push("That is already the current company slug");
  }
  const taken = profiles.some(
    (other) =>
      other.profileId !== profileId && companySlugFor(other) === newSlug
  );
  if (validation.ok && taken) {
    blockers.push("Another company in this organisation uses this slug");
  }
  const logins =
    validation.ok && orgSlug
      ? await Promise.all(
          (await findOrgClientLogins(org._id, { profileId, profileName })).map(
            async (login) => {
              const regenerate = await usesGeneratedClientPassword(
                login,
                currentSlug,
                orgSlug
              );
              return {
                userId: login.userId,
                profileName: login.profileName,
                email: login.email,
                passwordAction: regenerate
                  ? ("regenerated" as const)
                  : ("unchanged" as const),
                newPassword: regenerate ? `${newSlug}@${orgSlug}` : null,
              };
            }
          )
        )
      : [];
  return {
    organisationId: String(org._id),
    orgSlug,
    profileId,
    profileName,
    currentSlug,
    storedSlug: profile.portalSlug ?? null,
    newSlug,
    currentPortalPath: portalPath(orgSlug, currentSlug),
    newPortalPath: validation.ok ? portalPath(orgSlug, newSlug) : null,
    logins,
    blockers,
    canApply: blockers.length === 0,
  };
}

export async function applyCompanySlugChange(
  orgId: string,
  profileId: string,
  rawSlug: string,
  expectedCurrentSlug: string | null
) {
  const plan = await planCompanySlugChange(orgId, profileId, rawSlug);
  if (!plan) {
    return null;
  }
  if (plan.currentSlug !== expectedCurrentSlug) {
    return { changed: false as const, reason: "Slug changed; reload", plan };
  }
  if (!plan.canApply) {
    return { changed: false as const, reason: plan.blockers[0], plan };
  }
  const rewrites: LoginRewrite[] = await Promise.all(
    plan.logins.flatMap((login) =>
      login.newPassword
        ? [
            (async () => ({
              userId: login.userId,
              fromEmail: login.email,
              toEmail: login.email,
              passwordHash: await hashPassword(login.newPassword as string),
            }))(),
          ]
        : []
    )
  );
  try {
    await commitCompanySlugChange({
      orgId,
      profileId,
      oldPortalSlug: plan.storedSlug,
      newSlug: plan.newSlug,
      rewrites,
    });
  } catch (error) {
    return {
      changed: false as const,
      reason:
        error instanceof Error
          ? error.message
          : "Company slug change was rolled back",
      plan,
    };
  }
  return { changed: true as const, plan };
}
