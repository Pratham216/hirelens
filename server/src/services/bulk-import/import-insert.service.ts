import {
  createJobApplication,
  insertManyJobApplications,
} from "@queries/job-application.queries";

import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import type { SavedBulkImportApplication } from "./import-emits.service";

export async function insertImportApplicationsIgnoringDuplicates(
  newApplications: Record<string, unknown>[]
): Promise<{
  saved: SavedBulkImportApplication[];
  bouncedDocs: Record<string, unknown>[];
}> {
  if (newApplications.length === 0) {
    return { saved: [], bouncedDocs: [] };
  }
  const seenEmails = new Set<string>();
  const docsToInsert: Record<string, unknown>[] = [];
  const bouncedDocs: Record<string, unknown>[] = [];
  for (const doc of newApplications) {
    const normalized = normalizeEmailLower(doc.email);
    if (normalized) {
      if (seenEmails.has(normalized)) {
        bouncedDocs.push(doc);
        continue;
      }
      seenEmails.add(normalized);
    }
    docsToInsert.push(doc);
  }
  if (docsToInsert.length === 0) {
    return { saved: [], bouncedDocs };
  }
  const saved = await insertManyJobApplications(
    docsToInsert.map((doc) => createJobApplication(doc)),
    {
      ordered: false,
    }
  );
  return { saved, bouncedDocs };
}
