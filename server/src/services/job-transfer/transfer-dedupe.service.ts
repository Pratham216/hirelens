import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";

export interface ApplicationLean {
  _id?: unknown;
  email?: string;
  resume?: unknown;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  candidateUserId?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
}

export interface ExistingSets {
  existingEmails: Set<string>;
  existingResumes: Set<string>;
  existingNames: Set<string>;
}

export function getExistingTargetSets(
  targetJobApplications: ApplicationLean[]
): ExistingSets {
  const existingEmails = new Set<string>();
  const existingResumes = new Set<string>();
  const existingNames = new Set<string>();

  for (const app of targetJobApplications) {
    if (app.email) {
      const normalized = normalizeEmailLower(app.email);
      if (normalized) {
        existingEmails.add(normalized);
      }
    }
    if (app.resume && typeof app.resume === "string") {
      existingResumes.add(app.resume.trim().toLowerCase());
    }
    const first = (app.firstName || "").trim().toLowerCase();
    const last = (app.lastName || "").trim().toLowerCase();
    const phone = (app.phoneNumber || "").trim().toLowerCase();
    if (first || last) {
      existingNames.add(`${first}|${last}|${phone}`);
    }
  }

  return { existingEmails, existingResumes, existingNames };
}

const buildNameKey = (app: ApplicationLean): string | null => {
  const first = (app.firstName || "").trim().toLowerCase();
  const last = (app.lastName || "").trim().toLowerCase();
  if (!(first || last)) {
    return null;
  }
  const phone = (app.phoneNumber || "").trim().toLowerCase();
  return `${first}|${last}|${phone}`;
};

const isEmailDuplicate = (
  app: ApplicationLean,
  existingEmails: Set<string>,
  allocatedEmailsThisRequest: Set<string>
): boolean => {
  if (!app.email) {
    return false;
  }
  const lowerEmail = normalizeEmailLower(app.email);
  if (!lowerEmail) {
    return false;
  }
  return (
    existingEmails.has(lowerEmail) || allocatedEmailsThisRequest.has(lowerEmail)
  );
};

const isResumeDuplicate = (
  app: ApplicationLean,
  existingResumes: Set<string>
): boolean => {
  if (!(app.resume && typeof app.resume === "string")) {
    return false;
  }
  return existingResumes.has(app.resume.trim().toLowerCase());
};

const isNameDuplicate = (
  app: ApplicationLean,
  existingNames: Set<string>
): boolean => {
  const nameKey = buildNameKey(app);
  return nameKey !== null && existingNames.has(nameKey);
};

export function shouldCopyApplication(
  app: ApplicationLean,
  existingSets: ExistingSets,
  allocatedEmailsThisRequest: Set<string>
): boolean {
  const { existingEmails, existingResumes, existingNames } = existingSets;

  if (isEmailDuplicate(app, existingEmails, allocatedEmailsThisRequest)) {
    return false;
  }
  if (isResumeDuplicate(app, existingResumes)) {
    return false;
  }
  if (isNameDuplicate(app, existingNames)) {
    return false;
  }
  return true;
}
