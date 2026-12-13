import type { OrgClientLogin } from "@queries/org-slug.queries";
import { clientPasswordCandidates } from "../../utils/build-client-credentials.util";
import { comparePassword } from "../../utils/password.util";

export async function usesGeneratedClientPassword(
  login: OrgClientLogin,
  companySlug: string,
  orgSlug: string
): Promise<boolean> {
  if (!(login.passwordHash && (companySlug || login.profileName))) {
    return false;
  }
  const candidates = new Set([
    ...(companySlug ? [`${companySlug}@${orgSlug}`] : []),
    ...clientPasswordCandidates(login.email, [login.profileName]),
  ]);
  for (const candidate of candidates) {
    if (await comparePassword(candidate, login.passwordHash)) {
      return true;
    }
  }
  return false;
}
