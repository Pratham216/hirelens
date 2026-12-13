const TRAILING_SLASH_REGEX = /\/+$/;

export function resolveRefreshUrl(
  baseUrl: string,
  refreshPath: string
): string {
  const origin = baseUrl.replace(TRAILING_SLASH_REGEX, "");
  const path = refreshPath.startsWith("/") ? refreshPath : `/${refreshPath}`;
  return `${origin}${path}`;
}
