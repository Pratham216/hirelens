import { saveDocument } from "./cross-model/transactions.queries";
import { updateManyJobApplications } from "./job-application.queries";
import { findJobIdsByAuthor } from "./job-description.queries";
import { findUserHrByUserId, findUserHrLeanByUserId } from "./user-hr.queries";

export interface SourcingOptionRow {
  _id: string;
  userId: string;
  name: string;
}

function normalizeSourcingOptionName(name: string): string {
  return name.trim();
}

function shapeSourcingOptionRow(
  userId: string,
  rawName: string
): SourcingOptionRow {
  return { _id: rawName, userId, name: rawName.trim() };
}

function applySourcingOptionRename(
  list: string[] | undefined,
  id: string,
  name: string
): string[] {
  const current = list ?? [];
  if (current.includes(id)) {
    const next = [...current];
    next[next.indexOf(id)] = name;
    return next;
  }
  return [name];
}

function removeSourcingOption(
  list: string[] | undefined,
  id: string
): string[] | undefined {
  if (!list) {
    return undefined;
  }
  return list.filter((name) => name !== id);
}

export function shouldSkipSourcingCascade(
  oldName: string,
  newName: string
): boolean {
  return !oldName || oldName.trim() === newName;
}

export async function findSourcingOptionsForUser(
  userId: string
): Promise<SourcingOptionRow[]> {
  const userHr = await findUserHrLeanByUserId(userId).orFail();
  const list = userHr.customSourcingOptions || [];
  return list.map((name) => shapeSourcingOptionRow(userId, name));
}

export async function addSourcingOptionForUser(
  userId: string,
  rawName: string
): Promise<SourcingOptionRow> {
  const trimmedName = normalizeSourcingOptionName(rawName);

  const userHr = await findUserHrByUserId(userId).orFail();

  if (!userHr.customSourcingOptions) {
    userHr.customSourcingOptions = [];
  }

  userHr.customSourcingOptions.push(trimmedName);
  await saveDocument(userHr);

  return shapeSourcingOptionRow(userId, trimmedName);
}

export async function renameSourcingOptionForUser(
  userId: string,
  id: string,
  rawName: string
): Promise<SourcingOptionRow> {
  const trimmedName = normalizeSourcingOptionName(rawName);

  const userHr = await findUserHrByUserId(userId).orFail();

  userHr.customSourcingOptions = applySourcingOptionRename(
    userHr.customSourcingOptions,
    id,
    trimmedName
  );
  await saveDocument(userHr);

  return shapeSourcingOptionRow(userId, trimmedName);
}

export async function removeSourcingOptionForUser(
  userId: string,
  id: string
): Promise<{ id: string }> {
  const userHr = await findUserHrByUserId(userId).orFail();

  const next = removeSourcingOption(userHr.customSourcingOptions, id);
  if (next !== undefined) {
    userHr.customSourcingOptions = next;
  }
  await saveDocument(userHr);

  return { id };
}

export async function findJobIdsAddedByUser(userId: string): Promise<string[]> {
  const jobs = await findJobIdsByAuthor(userId);
  return jobs.map((job) => String(job._id));
}

export async function rewriteSourcedFromTag(
  jobIds: string[],
  oldName: string,
  newName: string
): Promise<void> {
  await updateManyJobApplications(
    { jobId: { $in: jobIds }, sourcedFrom: oldName },
    { $set: { sourcedFrom: newName } }
  );
}
