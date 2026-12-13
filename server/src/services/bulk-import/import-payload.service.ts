import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { buildNewApplicationFromSource } from "./import-application-builder.service";
import {
  buildSkippedCandidateFromSource,
  type SkippedImportCandidate,
} from "./import-response.service";

export function buildExistingEmailSet(
  existingEmails: (string | null | undefined)[]
) {
  return new Set(
    existingEmails
      .map((e) => normalizeEmailLower(e))
      .filter(Boolean) as string[]
  );
}

export function buildImportPayload(params: {
  sourceCandidates: Record<string, unknown>[];
  existingEmailSet: Set<string>;
  targetJobId: unknown;

  targetOrganisationId?: unknown;
  screeningQuestionsConfig: {
    preDefined?: string[];
    custom?: { question?: string }[];
  };
}): {
  newApplications: Record<string, unknown>[];
  skippedCandidates: SkippedImportCandidate[];
  skipped: number;
} {
  const {
    sourceCandidates,
    existingEmailSet,
    targetJobId,
    targetOrganisationId,
    screeningQuestionsConfig,
  } = params;

  const newApplications: Record<string, unknown>[] = [];
  const skippedCandidates: SkippedImportCandidate[] = [];
  let skipped = 0;

  const seenThisBatch = new Set<string>(existingEmailSet);

  for (const src of sourceCandidates) {
    const email = typeof src.email === "string" ? src.email : null;
    const normalizedEmail = normalizeEmailLower(email);

    if (normalizedEmail && seenThisBatch.has(normalizedEmail)) {
      skipped++;
      skippedCandidates.push(buildSkippedCandidateFromSource(src));
      continue;
    }
    if (normalizedEmail) {
      seenThisBatch.add(normalizedEmail);
    }

    if (!(email && normalizedEmail)) {
      skipped++;
      skippedCandidates.push(buildSkippedCandidateFromSource(src));
      continue;
    }

    const newApp = buildNewApplicationFromSource({
      src,
      targetJobId,
      targetOrganisationId,
      screeningQuestionsConfig,
    });
    newApplications.push(newApp);
  }

  return { newApplications, skippedCandidates, skipped };
}
