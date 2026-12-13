import { randomBytes } from "node:crypto";
import type { ResumeShareLinkRecord } from "@queries/resume-share-link.queries";
import { isDuplicateKeyError } from "@utils/is-duplicate-key-error.util";

const SHORT_ID_BYTES = 9;
const MAX_ID_ATTEMPTS = 3;
const SHORT_ID_PATTERN = /^[A-Za-z0-9_-]{12}$/;

export interface ShareableApplication {
  jobId: string;
  organisationId: string | null;
  resume: string | null;
}

export interface ResumeShareDeps {
  findApplication(applicationId: string): Promise<ShareableApplication | null>;
  canShare(jobId: string, userId: string): Promise<boolean>;
  findActive(
    applicationId: string,
    userId: string
  ): Promise<ResumeShareLinkRecord | null>;
  findByShortId(shortId: string): Promise<ResumeShareLinkRecord | null>;
  insert(record: ResumeShareLinkRecord): Promise<void>;
  revoke(shortId: string, revokedAt: Date): Promise<boolean>;
  signFile(fileUrl: string): Promise<string | null>;
  newShortId?: () => string;
  now?: () => Date;
}

export type CreateShareResult =
  | { status: "created"; shortId: string }
  | { status: "existing"; shortId: string }
  | { status: "not-found" }
  | { status: "forbidden" }
  | { status: "no-resume" };

export function generateShortId(): string {
  return randomBytes(SHORT_ID_BYTES).toString("base64url");
}

export function isValidShortId(value: string): boolean {
  return SHORT_ID_PATTERN.test(value);
}

async function insertWithFreshId(
  deps: ResumeShareDeps,
  base: Omit<ResumeShareLinkRecord, "shortId">
): Promise<string> {
  const nextId = deps.newShortId ?? generateShortId;
  for (let attempt = 1; ; attempt += 1) {
    const shortId = nextId();
    const failure = await deps.insert({ ...base, shortId }).then(
      () => null,
      (error: unknown) => error ?? new Error("Share link insert failed")
    );
    if (failure === null) {
      return shortId;
    }
    if (!isDuplicateKeyError(failure) || attempt >= MAX_ID_ATTEMPTS) {
      return Promise.reject(failure);
    }
  }
}

export async function createResumeShareLink(
  deps: ResumeShareDeps,
  input: { applicationId: string; userId: string }
): Promise<CreateShareResult> {
  const application = await deps.findApplication(input.applicationId);
  if (!application) {
    return { status: "not-found" };
  }
  if (!(await deps.canShare(application.jobId, input.userId))) {
    return { status: "forbidden" };
  }
  if (!application.resume) {
    return { status: "no-resume" };
  }
  const existing = await deps.findActive(input.applicationId, input.userId);
  if (existing && existing.organisationId === application.organisationId) {
    return { status: "existing", shortId: existing.shortId };
  }
  const shortId = await insertWithFreshId(deps, {
    applicationId: input.applicationId,
    organisationId: application.organisationId,
    createdBy: input.userId,
    revokedAt: null,
  });
  return { status: "created", shortId };
}

export async function resolveResumeShareRedirect(
  deps: ResumeShareDeps,
  shortId: string
): Promise<string | null> {
  if (!isValidShortId(shortId)) {
    return null;
  }
  const link = await deps.findByShortId(shortId);
  if (!link || link.revokedAt) {
    return null;
  }
  const application = await deps.findApplication(link.applicationId);
  if (!application?.resume) {
    return null;
  }
  if (link.organisationId !== application.organisationId) {
    return null;
  }
  return await deps.signFile(application.resume);
}

export async function revokeResumeShareLink(
  deps: ResumeShareDeps,
  input: { shortId: string; userId: string }
): Promise<boolean> {
  if (!isValidShortId(input.shortId)) {
    return false;
  }
  const link = await deps.findByShortId(input.shortId);
  if (!link || link.revokedAt) {
    return false;
  }
  if (link.createdBy !== input.userId) {
    const application = await deps.findApplication(link.applicationId);
    if (
      !(application && (await deps.canShare(application.jobId, input.userId)))
    ) {
      return false;
    }
  }
  const now = deps.now ?? (() => new Date());
  return await deps.revoke(input.shortId, now());
}
