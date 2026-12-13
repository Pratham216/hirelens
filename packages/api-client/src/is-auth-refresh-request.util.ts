export function isAuthRefreshRequest(
  requestUrl: string | undefined,
  refreshPath: string
): boolean {
  if (!requestUrl) {
    return false;
  }
  return requestUrl.includes(refreshPath);
}
