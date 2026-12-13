import { assertCanDeleteFile, assertCanUploadFile, findCandidateFileDoc, findCandidateProfile, loadDeletableFileRecord, persistUploadedFile, removeUploadedFile } from "@queries/job-application-candidate-profile.queries";

export async function getCandidateProfileFlow(
  input: Parameters<typeof findCandidateProfile>[0]
): Promise<Awaited<ReturnType<typeof findCandidateProfile>>> {
  return await findCandidateProfile(input);
}

export async function loadDeletableFileRecordFlow(
  ...args: Parameters<typeof loadDeletableFileRecord>
): Promise<Awaited<ReturnType<typeof loadDeletableFileRecord>>> {
  return await loadDeletableFileRecord(...args);
}

export async function assertCanDeleteFileFlow(
  ...args: Parameters<typeof assertCanDeleteFile>
): Promise<void> {
  await assertCanDeleteFile(...args);
}

export async function removeUploadedFileFlow(
  ...args: Parameters<typeof removeUploadedFile>
): Promise<void> {
  await removeUploadedFile(...args);
}

export async function findCandidateFileDocFlow(
  ...args: Parameters<typeof findCandidateFileDoc>
): Promise<Awaited<ReturnType<typeof findCandidateFileDoc>>> {
  return await findCandidateFileDoc(...args);
}

export async function assertCanUploadFileFlow(
  ...args: Parameters<typeof assertCanUploadFile>
): Promise<void> {
  await assertCanUploadFile(...args);
}

export async function persistUploadedFileFlow(
  ...args: Parameters<typeof persistUploadedFile>
): Promise<Awaited<ReturnType<typeof persistUploadedFile>>> {
  return await persistUploadedFile(...args);
}
