import type { GradingItem } from "../../../types/common-candidate-report-unique-skill-algo-grading-item.type";
import type { GradingSection } from "../../../types/common-candidate-report-unique-skill-algo-grading-section.type";

export function deduplicateSection(
  section: GradingSection,
  jdSection: GradingSection,
  skillSet: Set<string>
): GradingSection {
  const uniqueSkills: GradingSection = [];
  for (const item of section) {
    const skill = item.skill;
    const isPresentInJD = jdSection.some(
      (jdItem: GradingItem) => jdItem.skill === skill
    );

    if (isPresentInJD && !skillSet.has(skill)) {
      skillSet.add(skill);
      uniqueSkills.push(item);
    }
  }
  skillSet.clear();
  return uniqueSkills;
}
