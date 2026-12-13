import type { JobDetailData } from "@/types/dashboard";
import type { ResponsePoints } from "@/types/job";
import { buildResponsePointsFromCriteriaBuckets } from "@/utils/map/populate-points";

const DOUBLE_NEWLINE_REGEX = /\n\s*\n/;
const EXPERIENCE_SECTION_REGEX =
  /(?:Experience:|Experience\s*:?\s*)(.*?)(?=Technical\s*Skills:|Education|Soft\s*Skills|$)/is;
const TECHNICAL_SKILLS_SECTION_REGEX =
  /(?:Technical\s*Skills:|Technical\s*Skills\s*:?\s*)(.*?)(?=Education|Soft\s*Skills|$)/is;
const EDUCATION_SOFT_SKILLS_SECTION_REGEX =
  /(?:Education\s*&\s*Soft\s*Skills:|Education\s*and\s*Soft\s*Skills:|Education\s*&\s*Soft\s*Skills\s*:?\s*)(.*?)$/is;
const SENTENCE_SPLIT_REGEX = /\.\s+/;

const JSON_STRING_FIELD_REGEX =
  /"(FirstPoint|SecondPoint|ThirdPoint|point1|point2|point3|summary)"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
const JSON_ESCAPE_REGEX = /\\(u[0-9a-fA-F]{4}|["\\/bfnrt])/g;

const unescapeJsonString = (value: string): string =>
  value.replace(JSON_ESCAPE_REGEX, (sequence: string) => {
    const code = sequence.slice(1);
    if (code.startsWith("u")) {
      return String.fromCharCode(Number.parseInt(code.slice(1), 16));
    }
    switch (code) {
      case "n":
        return "\n";
      case "r":
        return "\r";
      case "t":
        return "\t";
      case "b":
        return "\b";
      case "f":
        return "\f";
      default:
        return code;
    }
  });

function parseSummaryAsJson(summary: string): ResponsePoints | null {
  if (!summary.trimStart().startsWith("{")) {
    return null;
  }
  const fields = new Map<string, string>();
  for (const match of summary.matchAll(JSON_STRING_FIELD_REGEX)) {
    const key = match[1];
    const rawValue = match[2];
    if (key !== undefined && rawValue !== undefined) {
      fields.set(key, unescapeJsonString(rawValue));
    }
  }

  const firstPoint = fields.get("FirstPoint") || fields.get("point1") || "";
  const secondPoint = fields.get("SecondPoint") || fields.get("point2") || "";
  const thirdPoint = fields.get("ThirdPoint") || fields.get("point3") || "";
  const parsedSummary = fields.get("summary") || summary;

  if (!(firstPoint || secondPoint || thirdPoint)) {
    return null;
  }

  return {
    FirstPoint: firstPoint,
    SecondPoint: secondPoint,
    ThirdPoint: thirdPoint,
    summary: parsedSummary,
  };
}

function parseSummaryByDoubleNewline(summary: string): ResponsePoints | null {
  const sectionsByNewline = summary
    .split(DOUBLE_NEWLINE_REGEX)
    .map((s) => s.trim())
    .filter((s) => s);

  if (sectionsByNewline.length < 3) {
    return null;
  }

  return {
    FirstPoint: sectionsByNewline[0],
    SecondPoint: sectionsByNewline[1],
    ThirdPoint: sectionsByNewline.slice(2).join(" ").trim(),
    summary,
  };
}

function parseSummaryBySectionRegex(summary: string): ResponsePoints | null {
  const experienceMatch = summary.match(EXPERIENCE_SECTION_REGEX);
  const technicalSkillsMatch = summary.match(TECHNICAL_SKILLS_SECTION_REGEX);
  const educationSoftSkillsMatch = summary.match(
    EDUCATION_SOFT_SKILLS_SECTION_REGEX
  );

  if (!(experienceMatch && technicalSkillsMatch && educationSoftSkillsMatch)) {
    return null;
  }

  return {
    FirstPoint: experienceMatch[1].trim(),
    SecondPoint: technicalSkillsMatch[1].trim(),
    ThirdPoint: educationSoftSkillsMatch[1].trim(),
    summary,
  };
}

function parseSummaryBySentences(summary: string): ResponsePoints | null {
  const sentences = summary
    .split(SENTENCE_SPLIT_REGEX)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (sentences.length < 2) {
    return null;
  }

  const firstPoint = sentences[0] + (sentences[0].endsWith(".") ? "" : ".");
  const secondPoint = sentences[1] + (sentences[1].endsWith(".") ? "" : ".");
  const thirdPointText = sentences.slice(2).join(". ").trim();
  const thirdPoint = thirdPointText
    ? thirdPointText + (thirdPointText.endsWith(".") ? "" : ".")
    : "";

  return {
    FirstPoint: firstPoint,
    SecondPoint: secondPoint,
    ThirdPoint: thirdPoint,
    summary,
  };
}

function parseSummaryByLines(summary: string): ResponsePoints | null {
  const lines = summary
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return null;
  }

  return {
    FirstPoint: lines[0],
    SecondPoint: lines[1],
    ThirdPoint: lines.slice(2).join(" ").trim() || "",
    summary,
  };
}

function buildResponsePointsFromSummary(
  summary: string
): ResponsePoints | null {
  if (!summary) {
    return null;
  }

  return (
    parseSummaryAsJson(summary) ||
    parseSummaryByDoubleNewline(summary) ||
    parseSummaryBySectionRegex(summary) ||
    parseSummaryBySentences(summary) ||
    parseSummaryByLines(summary) || {
      FirstPoint: summary,
      SecondPoint: "",
      ThirdPoint: "",
      summary,
    }
  );
}

export function buildJobSummaryPoints(
  jobDetail: JobDetailData
): ResponsePoints {
  const fromBuckets = buildResponsePointsFromCriteriaBuckets(
    jobDetail.screeningCriteriaData
  );
  if (fromBuckets) {
    return fromBuckets;
  }

  const summary = jobDetail.screeningCriteriaData.idealCandidateSummary;
  return (
    buildResponsePointsFromSummary(summary || "") || {
      FirstPoint: summary || "",
      SecondPoint: "",
      ThirdPoint: "",
      summary: summary || "",
    }
  );
}
