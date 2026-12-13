import type { z } from "zod";
import { JDAnalysisResponse } from "../openai/schemas/jd-analysis.schema";

type MockSkill = z.infer<typeof JDAnalysisResponse>["technicalSkills"][number];
type MockJobType = z.infer<typeof JDAnalysisResponse>["jobTypes"][number];
type SalaryPeriod = z.infer<typeof JDAnalysisResponse>["salaryPeriod"];

const MAX_SKILLS = 8;
const MAX_LOCATIONS = 5;
const MAX_TITLE_LENGTH = 80;

const PARAGRAPH_SPLIT_REGEX = /\n\s*\n/;
const HTML_TAG_REGEX = /<[^>]*>/g;
const WHITESPACE_RUN_REGEX = /\s+/g;
const COMMA_REGEX = /,/g;
const EXPERIENCE_RANGE_REGEX = /(\d+)\s*-\s*(\d+)\s*(?:years?|yrs)/i;
const EXPERIENCE_MIN_REGEX = /(\d+)\s*\+\s*(?:years?|yrs)/i;
const RUPEE_AMOUNT_REGEX = /(?:₹|rs\.?)\s*([\d,]+)/i;
const MONTH_PERIOD_REGEX = /per month|\bmonth\b/i;
const LPA_AMOUNT_REGEX = /(\d+(?:\.\d+)?)\s*lpa/i;
const REMOTE_REGEX = /remote/i;
const HYBRID_REGEX = /hybrid/i;
const FULL_TIME_REGEX = /full.?time/i;
const PART_TIME_REGEX = /part.?time/i;
const INTERN_REGEX = /intern/i;
const ON_SITE_REGEX = /on.?site|onsite|\boffice\b/i;

const ESCAPE_PATTERNS: [RegExp, string][] = [
  [/&/g, "&amp;"],
  [/</g, "&lt;"],
  [/>/g, "&gt;"],
  [/"/g, "&quot;"],
];

const escapeHtml = (value: string): string => {
  let escaped = value;
  for (const [pattern, replacement] of ESCAPE_PATTERNS) {
    escaped = escaped.replace(pattern, replacement);
  }
  return escaped;
};

const stripTags = (value: string): string =>
  value.replace(HTML_TAG_REGEX, " ").replace(WHITESPACE_RUN_REGEX, " ");

const toHtmlParagraphs = (value: string): string => {
  const blocks = value
    .split(PARAGRAPH_SPLIT_REGEX)
    .map((block) => block.trim())
    .filter(Boolean);
  const source = blocks.length > 0 ? blocks : [value.trim()];
  return source.map((block) => `<p>${escapeHtml(block)}</p>`).join("");
};

const toSkill = (
  skill: string,
  priority: MockSkill["priority"]
): MockSkill => ({
  skill,
  priority,
  shortFormOfSkill: skill,
});

const findKeywords = (
  text: string,
  entries: [RegExp, string][],
  limit: number
): MockSkill[] => {
  const skills: MockSkill[] = [];
  for (const [pattern, skill] of entries) {
    if (skills.length >= limit) {
      break;
    }
    if (pattern.test(text)) {
      skills.push(toSkill(skill, "Important"));
    }
  }
  return skills;
};

const TECHNICAL_KEYWORDS: [RegExp, string][] = [
  [/\bnode(\.js)?\b/i, "Node.js"],
  [/\btypescript\b/i, "TypeScript"],
  [/\bjavascript\b/i, "JavaScript"],
  [/\breact\b/i, "React"],
  [/\bpython\b/i, "Python"],
  [/\bjava\b/i, "Java"],
  [/\baws\b/i, "AWS"],
  [/\bdocker\b/i, "Docker"],
  [/\bkubernetes\b/i, "Kubernetes"],
  [/\bpostgres(ql)?\b/i, "PostgreSQL"],
  [/\bmicroservices\b/i, "Microservices"],
  [/\brest\b/i, "REST APIs"],
  [/\bci\/cd\b/i, "CI/CD"],
  [/\bgit\b/i, "Git"],
];

const EDUCATION_KEYWORDS: [RegExp, string][] = [
  [/\bb\.?\s?tech\b/i, "B.Tech"],
  [/\bmba\b/i, "MBA"],
  [/\bph\.?\s?d\b/i, "PhD"],
  [/\bmaster'?s\b/i, "Master's degree"],
  [/\bbachelor'?s\b/i, "Bachelor's degree"],
  [/\bdegree\b/i, "Bachelor's degree"],
];

const SOFT_SKILL_KEYWORDS: [RegExp, string][] = [
  [/\bcommunication\b/i, "Communication"],
  [/\bleadership\b/i, "Leadership"],
  [/\bownership\b/i, "Ownership"],
  [/\bproblem solving\b/i, "Problem Solving"],
  [/\bcollaboration\b/i, "Collaboration"],
];

const CITY_KEYWORDS: [RegExp, string][] = [
  [/\bbengaluru\b/i, "Bengaluru"],
  [/\bbangalore\b/i, "Bengaluru"],
  [/\bmumbai\b/i, "Mumbai"],
  [/\bdelhi\b/i, "Delhi"],
  [/\bhyderabad\b/i, "Hyderabad"],
  [/\bchennai\b/i, "Chennai"],
  [/\bpune\b/i, "Pune"],
  [/\bkolkata\b/i, "Kolkata"],
  [/\bjaipur\b/i, "Jaipur"],
  [/\bnoida\b/i, "Noida"],
  [/\bgurgaon\b/i, "Gurugram"],
  [/\bgurugram\b/i, "Gurugram"],
];

const JOB_TYPE_KEYWORDS: [RegExp, MockJobType][] = [
  [REMOTE_REGEX, "Remote"],
  [HYBRID_REGEX, "Hybrid"],
  [FULL_TIME_REGEX, "Full Time"],
  [PART_TIME_REGEX, "Part Time"],
  [INTERN_REGEX, "Internship"],
  [ON_SITE_REGEX, "On-Site"],
];

const unique = (values: string[]): string[] => [...new Set(values)];

const extractJobTitle = (plainText: string): string => {
  const firstLine = plainText
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean);
  if (!firstLine) {
    return "Mock Job Title";
  }
  if (firstLine.length > MAX_TITLE_LENGTH) {
    return `${firstLine.slice(0, MAX_TITLE_LENGTH - 3)}...`;
  }
  return firstLine;
};

const extractExperience = (
  plainText: string
): { minExperience: string | null; maxExperience: string | null } => {
  const range = plainText.match(EXPERIENCE_RANGE_REGEX);
  if (range) {
    return { minExperience: range[1], maxExperience: range[2] };
  }
  const minimum = plainText.match(EXPERIENCE_MIN_REGEX);
  if (minimum) {
    return { minExperience: minimum[1], maxExperience: null };
  }
  return { minExperience: null, maxExperience: null };
};

const extractSalary = (
  plainText: string
): { minSalary: string | null; salaryPeriod: SalaryPeriod } => {
  const rupee = plainText.match(RUPEE_AMOUNT_REGEX);
  if (rupee) {
    const amount = rupee[1].replace(COMMA_REGEX, "");
    if (MONTH_PERIOD_REGEX.test(plainText)) {
      return { minSalary: amount, salaryPeriod: "Per Month" };
    }
    return { minSalary: amount, salaryPeriod: "Per Year" };
  }
  const lpa = plainText.match(LPA_AMOUNT_REGEX);
  if (lpa) {
    return {
      minSalary: String(Math.round(Number.parseFloat(lpa[1]) * 100_000)),
      salaryPeriod: "Per Year",
    };
  }
  return { minSalary: null, salaryPeriod: null };
};

const extractJobTypes = (plainText: string): MockJobType[] => {
  const types: MockJobType[] = [];
  for (const [pattern, jobType] of JOB_TYPE_KEYWORDS) {
    if (pattern.test(plainText)) {
      types.push(jobType);
    }
  }
  return types;
};

export function buildMockJdAnalysisResponse(
  jobDescription: string
): z.infer<typeof JDAnalysisResponse> {
  const plainText = stripTags(jobDescription || "");
  const { minExperience, maxExperience } = extractExperience(plainText);
  const { minSalary, salaryPeriod } = extractSalary(plainText);
  const locations = unique(
    CITY_KEYWORDS.filter(([pattern]) => pattern.test(plainText)).map(
      ([, city]) => city
    )
  ).slice(0, MAX_LOCATIONS);

  return JDAnalysisResponse.parse({
    jobTitle: extractJobTitle(plainText),
    companyName: "Mock Company",
    experience:
      minExperience === null
        ? []
        : [toSkill(`${minExperience}+ years of experience`, "Very Important")],
    technicalSkills: findKeywords(plainText, TECHNICAL_KEYWORDS, MAX_SKILLS),
    education: findKeywords(plainText, EDUCATION_KEYWORDS, 3),
    softSkills: findKeywords(plainText, SOFT_SKILL_KEYWORDS, 4),
    jobDescriptionHTML: toHtmlParagraphs(jobDescription || ""),
    minExperience,
    maxExperience,
    experiencePeriod: minExperience === null ? null : "Years",
    minSalary,
    maxSalary: null,
    salaryPeriod,
    locations,
    jobTypes: extractJobTypes(plainText),
  });
}
