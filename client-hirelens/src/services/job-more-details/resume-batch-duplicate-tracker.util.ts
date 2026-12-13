export interface ResumeBatchDuplicateTracker {
  claimParsedIdentity: (
    cvContent: unknown,
    fileKey: string
  ) => {
    duplicate: boolean;
    message?: string;
  };
}

function normalizeEmailLower(email: unknown): string {
  if (typeof email !== "string") {
    return "";
  }
  return email.toLowerCase().trim().replace(/\s+/g, "");
}

function emailFromCvContent(cvContent: unknown): string {
  const parsed = cvContent as {
    resume?: {
      About?: {
        Email?: string | null;
      };
    };
  };
  return normalizeEmailLower(parsed?.resume?.About?.Email);
}

export function createResumeBatchDuplicateTracker(): ResumeBatchDuplicateTracker {
  const emailOwnerByNormalized = new Map<string, string>();

  return {
    claimParsedIdentity(cvContent: unknown, fileKey: string) {
      const email = emailFromCvContent(cvContent);
      if (!email) {
        return { duplicate: false };
      }
      const owner = emailOwnerByNormalized.get(email);
      if (owner && owner !== fileKey) {
        return {
          duplicate: true,
          message:
            "Duplicate resume in this upload — same email as another file",
        };
      }
      emailOwnerByNormalized.set(email, fileKey);
      return { duplicate: false };
    },
  };
}
