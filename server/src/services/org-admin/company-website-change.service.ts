import {
  commitCompanyWebsiteChange,
  findOrgClientLogins,
  findOrgForSlugChange,
} from "@queries/org-slug.queries";
import { extractDomain } from "../../utils/build-client-credentials.util";
import {
  rewriteClientLoginDomain,
  validateCompanyWebsite,
} from "../../utils/client-domain.util";
import { markLoginEmailConflicts } from "./login-email-conflicts.util";

export interface WebsiteLoginChange {
  userId: string;
  profileName: string;
  fromEmail: string;
  toEmail: string | null;
  conflict: boolean;
}

export interface CompanyWebsitePlan {
  organisationId: string;
  orgSlug: string | null;
  profileId: string;
  profileName: string;
  currentWebsite: string | null;
  currentDomain: string;
  newWebsite: string;
  newDomain: string;
  rewriteClientEmails: boolean;
  logins: WebsiteLoginChange[];
  blockers: string[];
  canApply: boolean;
}

export async function planCompanyWebsiteChange(
  orgId: string,
  profileId: string,
  rawWebsite: string,
  rewriteClientEmails: boolean
): Promise<CompanyWebsitePlan | null> {
  const org = await findOrgForSlugChange(orgId);
  const matches = (org?.organizationProfiles ?? []).filter(
    (profile) => profile.profileId === profileId
  );
  if (!org || matches.length !== 1) {
    return null;
  }
  const profile = matches[0];
  const profileName = profile.organization_name?.trim() ?? "";
  const currentWebsite = profile.website ?? null;
  const currentDomain = extractDomain(currentWebsite, profileName);
  const orgSlug = org.slug?.trim() || null;
  const validation = validateCompanyWebsite(rawWebsite);
  const newWebsite = validation.ok ? validation.website : rawWebsite.trim();
  const newDomain = validation.ok ? validation.domain : "";
  const blockers: string[] = validation.ok ? [] : [validation.reason];
  if (validation.ok && newWebsite === currentWebsite) {
    blockers.push("That is already the current website");
  }
  const logins: WebsiteLoginChange[] = validation.ok
    ? (await findOrgClientLogins(org._id, { profileId, profileName })).map(
        (login) => ({
          userId: login.userId,
          profileName: login.profileName,
          fromEmail: login.email,
          toEmail: rewriteClientEmails
            ? rewriteClientLoginDomain(
                login.email,
                orgSlug,
                currentDomain,
                newDomain
              )
            : null,
          conflict: false,
        })
      )
    : [];
  blockers.push(...(await markLoginEmailConflicts(logins)));
  return {
    organisationId: String(org._id),
    orgSlug,
    profileId,
    profileName,
    currentWebsite,
    currentDomain,
    newWebsite,
    newDomain,
    rewriteClientEmails,
    logins,
    blockers,
    canApply: blockers.length === 0,
  };
}

export async function applyCompanyWebsiteChange(
  orgId: string,
  profileId: string,
  rawWebsite: string,
  rewriteClientEmails: boolean,
  expectedCurrentWebsite: string | null
) {
  const plan = await planCompanyWebsiteChange(
    orgId,
    profileId,
    rawWebsite,
    rewriteClientEmails
  );
  if (!plan) {
    return null;
  }
  if (plan.currentWebsite !== expectedCurrentWebsite) {
    return { changed: false as const, reason: "Website changed; reload", plan };
  }
  if (!plan.canApply) {
    return { changed: false as const, reason: plan.blockers[0], plan };
  }
  try {
    await commitCompanyWebsiteChange({
      orgId,
      profileId,
      oldWebsite: plan.currentWebsite,
      newWebsite: plan.newWebsite,
      rewrites: plan.logins.flatMap((login) =>
        login.toEmail
          ? [
              {
                userId: login.userId,
                fromEmail: login.fromEmail,
                toEmail: login.toEmail,
                passwordHash: null,
              },
            ]
          : []
      ),
    });
  } catch (error) {
    return {
      changed: false as const,
      reason:
        error instanceof Error
          ? error.message
          : "Website change was rolled back",
      plan,
    };
  }
  return { changed: true as const, plan };
}
