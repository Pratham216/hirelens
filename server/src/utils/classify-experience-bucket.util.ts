export type ExperienceBucket = "work" | "internship";

const SHORT_TERM_MAX_MONTHS = 6;

const EXPLICIT_INTERNSHIP_TITLE_REGEX =
  /\b(?:intern(?:ship)?s?|trainees?|apprentices?(?:hips?)?)\b/i;

const FREELANCE_OR_CONTRACT_TITLE_REGEX =
  /\b(?:freelance|freelancer|contract(?:or|ing)?)\b/i;

export interface ExperienceClassifyInput {
  Title?: string | null;
  Type?: string | null;

  durationMonths: number;
}

const isExplicitInternship = (type: string, title: string): boolean =>
  type === "internship" || EXPLICIT_INTERNSHIP_TITLE_REGEX.test(title);

const isFreelanceOrContract = (type: string, title: string): boolean =>
  type === "freelance" ||
  type === "contract" ||
  FREELANCE_OR_CONTRACT_TITLE_REGEX.test(title);

export const classifyExperienceBucket = (
  item: ExperienceClassifyInput
): ExperienceBucket => {
  const title = String(item.Title || "").toLowerCase();
  const type = String(item.Type || "").toLowerCase();

  if (isExplicitInternship(type, title)) {
    return "internship";
  }

  if (type === "full-time" || type === "part-time") {
    return "work";
  }

  if (isFreelanceOrContract(type, title)) {
    return item.durationMonths > SHORT_TERM_MAX_MONTHS ? "work" : "internship";
  }

  return "work";
};
