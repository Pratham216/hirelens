import { insertManyJobApplications } from "@queries/job-application.queries";
import type mongoose from "mongoose";
import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { createCandidateNotification } from "../reminder-send/create-candidate-notification.util";
import type { ApplicationLean } from "./transfer-dedupe.service";

function emailKeyForRecord(record: Record<string, unknown>): string {
  if (typeof record.emailLower === "string") {
    return normalizeEmailLower(record.emailLower);
  }
  if (typeof record.email === "string") {
    return normalizeEmailLower(record.email);
  }
  return "";
}

function dedupeDocsByEmail<T>(
  docsToInsert: T[],
  appsToCopy: ApplicationLean[]
): { filteredDocs: T[]; successSources: ApplicationLean[] } {
  const seenEmails = new Set<string>();
  const filteredDocs: T[] = [];
  const successSources: ApplicationLean[] = [];
  for (let index = 0; index < docsToInsert.length; index++) {
    const doc = docsToInsert[index];
    const emailKey = emailKeyForRecord(doc as Record<string, unknown>);
    if (emailKey) {
      if (seenEmails.has(emailKey)) {
        continue;
      }
      seenEmails.add(emailKey);
    }
    filteredDocs.push(doc);
    const source = appsToCopy[index];
    if (source) {
      successSources.push(source);
    }
  }
  return { filteredDocs, successSources };
}

export async function cloneAndSaveApplications(
  appsToCopy: ApplicationLean[],
  targetJobId: mongoose.Types.ObjectId,
  targetOrganisationId: mongoose.Types.ObjectId | null,
  actorUserId: string
): Promise<mongoose.Types.ObjectId[]> {
  if (appsToCopy.length === 0) {
    return [];
  }

  const jobId = String(targetJobId);

  const docsToInsert = appsToCopy.map((app) => {
    const { _id, createdAt, updatedAt, ...appObjWithoutId } = app;

    const record = appObjWithoutId as Record<string, unknown>;
    const clonedEmailLower =
      typeof record.email === "string" ? normalizeEmailLower(record.email) : "";
    return {
      ...appObjWithoutId,
      emailLower: clonedEmailLower || undefined,
      organisationId: targetOrganisationId,
      jobId: targetJobId,
      createdAt: createdAt
        ? new Date(createdAt as string | number | Date)
        : undefined,
      updatedAt: updatedAt
        ? new Date(updatedAt as string | number | Date)
        : undefined,
    };
  });

  const { filteredDocs, successSources } = dedupeDocsByEmail(
    docsToInsert,
    appsToCopy
  );

  const inserted = await insertManyJobApplications(filteredDocs, {
    ordered: false,
  });

  const clonedAppIds: mongoose.Types.ObjectId[] = [];
  for (let i = 0; i < inserted.length; i++) {
    const newApp = inserted[i];
    const stage = String((newApp as { stage?: string }).stage || "");

    const candidateUserId = (
      successSources[i]?.candidateUserId as { toString?: () => string } | null
    )?.toString?.();
    if (candidateUserId) {
      await createCandidateNotification({
        recipientUserId: candidateUserId,
        actorUserId,
        jobId,
        jobApplicationId: String(newApp._id),
        type: "stage_change",
        fromStage: "",
        toStage: stage || "Sourced",
      });
    }
    clonedAppIds.push(newApp._id as mongoose.Types.ObjectId);
  }

  return clonedAppIds;
}
