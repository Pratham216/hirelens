export interface SkippedImportCandidate {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
}

export interface BulkImportResponseCandidate {
  _id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  resumeParsedData: Record<string, unknown>;
  resume: string | null;
}

export function buildSkippedCandidateFromSource(
  src: Record<string, unknown>
): SkippedImportCandidate {
  return {
    firstName: typeof src.firstName === "string" ? src.firstName : null,
    lastName: typeof src.lastName === "string" ? src.lastName : null,
    email: typeof src.email === "string" ? src.email : null,
  };
}

export function formatBulkImportResponseCandidates(
  savedApplications: unknown[]
): BulkImportResponseCandidate[] {
  return savedApplications.map((app) => ({
    _id: String((app as { _id: unknown })._id),
    firstName: (app as { firstName?: string | null }).firstName || null,
    lastName: (app as { lastName?: string | null }).lastName || null,
    email: (app as { email?: string | null }).email || null,
    resumeParsedData:
      (app as { resumeParsedData?: Record<string, unknown> })
        .resumeParsedData || {},
    resume: (app as { resume?: string | null }).resume || null,
  }));
}
