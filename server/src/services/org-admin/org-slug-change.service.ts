import {
  commitOrgSlugChange,
  findOrgClientLogins,
  findOrgForSlugChange,
  findSlugOwnerId,
  type LoginRewrite,
  type OrgClientLogin,
} from "@queries/org-slug.queries";
import {
  type CompanySlugSource,
  loginCompanySlug,
} from "../../utils/company-slug.util";
import {
  nextPreviousSlugs,
  rewriteClientLoginEmail,
  validateOrgSlug,
} from "../../utils/org-slug.util";
import { hashPassword } from "../../utils/password.util";
import { usesGeneratedClientPassword } from "./generated-password.util";
import { markLoginEmailConflicts } from "./login-email-conflicts.util";

export interface SlugLoginChange {
  userId: string;
  profileName: string;
  fromEmail: string;
  toEmail: string | null;
  conflict: boolean;
  passwordAction: "regenerated" | "unchanged";
  newPassword: string | null;
}

export interface SlugChangePlan {
  organisationId: string;
  currentSlug: string | null;
  newSlug: string;
  previousSlugs: string[];
  rewriteClientEmails: boolean;
  logins: SlugLoginChange[];
  blockers: string[];
  canApply: boolean;
}

async function planLogin(
  login: OrgClientLogin,
  profiles: CompanySlugSource[],
  oldSlug: string | null,
  newSlug: string,
  rewrite: boolean
): Promise<SlugLoginChange> {
  const companySlug = loginCompanySlug(
    profiles,
    login.profileId,
    login.profileName
  );
  const toEmail =
    rewrite && oldSlug
      ? rewriteClientLoginEmail(login.email, oldSlug, newSlug)
      : null;
  const regenerate =
    Boolean(toEmail && oldSlug) &&
    (await usesGeneratedClientPassword(login, companySlug, oldSlug as string));
  return {
    userId: login.userId,
    profileName: login.profileName,
    fromEmail: login.email,
    toEmail,
    conflict: false,
    passwordAction: regenerate ? "regenerated" : "unchanged",
    newPassword: regenerate && companySlug ? `${companySlug}@${newSlug}` : null,
  };
}

export async function planOrgSlugChange(
  orgId: string,
  rawSlug: string,
  rewriteClientEmails: boolean
): Promise<SlugChangePlan | null> {
  const org = await findOrgForSlugChange(orgId);
  if (!org) {
    return null;
  }
  const currentSlug = org.slug?.trim() || null;
  const validation = validateOrgSlug(rawSlug);
  const newSlug = validation.ok ? validation.slug : rawSlug.trim();
  const blockers: string[] = validation.ok ? [] : [validation.reason];
  if (validation.ok && newSlug === currentSlug) {
    blockers.push("That is already the current slug");
  }
  if (validation.ok && (await findSlugOwnerId(newSlug, org._id))) {
    blockers.push("Another organisation uses or used this slug");
  }
  const logins = validation.ok
    ? await Promise.all(
        (await findOrgClientLogins(org._id)).map((login) =>
          planLogin(
            login,
            org.organizationProfiles ?? [],
            currentSlug,
            newSlug,
            rewriteClientEmails
          )
        )
      )
    : [];
  blockers.push(...(await markLoginEmailConflicts(logins)));
  return {
    organisationId: String(org._id),
    currentSlug,
    newSlug,
    previousSlugs: nextPreviousSlugs(org.previousSlugs, currentSlug, newSlug),
    rewriteClientEmails,
    logins,
    blockers,
    canApply: blockers.length === 0,
  };
}

export async function applyOrgSlugChange(
  orgId: string,
  rawSlug: string,
  rewriteClientEmails: boolean,
  expectedCurrentSlug: string | null
) {
  const plan = await planOrgSlugChange(orgId, rawSlug, rewriteClientEmails);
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
      login.toEmail
        ? [
            (async () => ({
              userId: login.userId,
              fromEmail: login.fromEmail,
              toEmail: login.toEmail as string,
              passwordHash: login.newPassword
                ? await hashPassword(login.newPassword)
                : null,
            }))(),
          ]
        : []
    )
  );
  try {
    await commitOrgSlugChange({
      orgId,
      oldSlug: plan.currentSlug,
      newSlug: plan.newSlug,
      previousSlugs: plan.previousSlugs,
      rewrites,
    });
  } catch (error) {
    return {
      changed: false as const,
      reason:
        error instanceof Error ? error.message : "Slug change was rolled back",
      plan,
    };
  }
  return { changed: true as const, plan };
}
