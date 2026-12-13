import type { Grading } from "../../types/common-candidate-report-unique-skill-algo-grading.type";
import { deduplicateSection } from "./utils/deduplicate-section.util";
import { isGradingSection } from "./utils/is-grading-section.util";

export function deduplicateSkills(jdGrading: Grading, cvGrading: Grading) {
  const skillSet = new Set<string>();

  for (const sectionKey of Object.keys(jdGrading)) {
    const jdSection = jdGrading[sectionKey];
    const cvSection = cvGrading[sectionKey];

    if (isGradingSection(jdSection) && isGradingSection(cvSection)) {
      cvGrading[sectionKey] = deduplicateSection(
        cvSection,
        jdSection,
        skillSet
      );
    }
  }

  return cvGrading;
}
