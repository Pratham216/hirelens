export function collectUniqueMatches(
  rawText: string,
  patterns: RegExp[],
  pick: (match: RegExpMatchArray, patternIndex: number) => string,
  normalize: (raw: string) => string | null,
  keyOf: (value: string) => string = (value) => value
): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  patterns.forEach((pattern, patternIndex) => {
    for (const match of rawText.matchAll(pattern)) {
      const value = normalize(pick(match, patternIndex) || "");
      if (!value) {
        continue;
      }
      const key = keyOf(value);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      found.push(value);
    }
  });
  return found;
}
