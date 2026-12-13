export function dedupeResumeFilesByName(
  existing: File[],
  incoming: File[]
): { accepted: File[]; skippedNames: string[] } {
  const seen = new Set(existing.map((file) => file.name.toLowerCase()));
  const accepted: File[] = [];
  const skippedNames: string[] = [];

  for (const file of incoming) {
    const key = file.name.toLowerCase();
    if (seen.has(key)) {
      skippedNames.push(file.name);
      continue;
    }
    seen.add(key);
    accepted.push(file);
  }

  return { accepted, skippedNames };
}
