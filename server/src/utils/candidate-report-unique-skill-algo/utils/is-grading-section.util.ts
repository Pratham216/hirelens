import type { GradingSection } from "../../../types/common-candidate-report-unique-skill-algo-grading-section.type";

export function isGradingSection(value: unknown): value is GradingSection {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "skill" in item &&
        typeof (item as { skill?: unknown }).skill === "string"
    )
  );
}
