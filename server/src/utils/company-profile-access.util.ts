export function compareCompanyProfileIds(
  clientProfileId: string | null | undefined,
  jobProfileId: string | null | undefined
): boolean | null {
  if (!(clientProfileId || jobProfileId)) {
    return null;
  }
  return Boolean(
    clientProfileId && jobProfileId && clientProfileId === jobProfileId
  );
}
