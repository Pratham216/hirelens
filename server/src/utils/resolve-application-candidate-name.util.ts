import { normalizeCandidateName } from "./normalize-candidate-name.util";

export const resolveApplicationCandidateName = (
  parserName: string | null | undefined,
  graderName: string | null | undefined
): string | null => {
  const normalizedParser = normalizeCandidateName(parserName);
  if (normalizedParser) {
    return normalizedParser;
  }
  return normalizeCandidateName(graderName);
};
