import { z } from "zod";
import { parseJsonUnknown } from "../../../utils/parse-json-safe.util";

const previousStageOutputSchema = z
  .object({
    jobTitle: z.unknown().optional(),
    experience: z.array(z.unknown()).optional(),
    technicalSkills: z.array(z.unknown()).optional(),
    education: z.array(z.unknown()).optional(),
    softSkills: z.array(z.unknown()).optional(),
    JD: z.unknown().optional(),
  })
  .catchall(z.unknown());

export type PreviousStageOutput = z.infer<typeof previousStageOutputSchema>;

export function parsePreviousStageOutput(
  previousContent: string[]
): PreviousStageOutput {
  const raw = z.string().trim().min(1).parse(previousContent[0]);
  const decoded: unknown = parseJsonUnknown(raw);
  return previousStageOutputSchema.parse(decoded);
}
