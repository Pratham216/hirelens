import { findTakenEmails } from "@queries/org-slug.queries";

export async function markLoginEmailConflicts(
  logins: Array<{ toEmail: string | null; conflict: boolean }>
): Promise<string[]> {
  const targets = logins.flatMap((login) => login.toEmail ?? []);
  const taken = await findTakenEmails(targets);
  const blockers: string[] = [];
  for (const login of logins) {
    login.conflict = Boolean(login.toEmail && taken.has(login.toEmail));
    if (login.conflict) {
      blockers.push(`${login.toEmail} already belongs to another user`);
    }
  }
  if (new Set(targets).size !== targets.length) {
    blockers.push("Two client logins would get the same email");
  }
  return blockers;
}
