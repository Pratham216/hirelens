export function toBullJobId(dedupKey: string): string {
  return dedupKey.replaceAll(":", "-");
}
