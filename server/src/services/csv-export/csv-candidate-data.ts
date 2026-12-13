import type mongoose from "mongoose";
import { formatExperienceDuration as formatExperience } from "../../utils/format-experience-duration.util";
import { splitExperienceMonths } from "../../utils/resolve-experience-months.util";

export type CandidateComment =
  | string
  | { text?: unknown; comment?: unknown; message?: unknown; value?: unknown };

export interface CandidateScreeningQA {
  question?: string;
  answer?: string | string[] | null;
}

export interface CandidateLean {
  _id: mongoose.Types.ObjectId;
  createdAt?: Date | string | null;
  screeningScore?: number | null;
  stage?: string | null;
  resume?: string | null;
  comments?: CandidateComment | CandidateComment[] | null;
  isBulkUploadApplication?: boolean | null;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  linkedin?: string | null;
  yearsOfExperience?: number | null;
  monthsOfExperience?: number | null;
  experienceMonths?: number | null;
  educationalDetails?: string | null;
  currentDesignation?: string | null;
  currentEmployer?: string | null;
  cvGrading?: {
    profile_details?: {
      college?: string | null;
      education_degree_and_field_name?: string | null;
      contact?: string | null;
      email?: string | null;
      current_designation?: string | null;
      current_employer?: string | null;
      linkedin_url?: string | null;
      linkedinUrl?: string | null;
      linkedin?: string | null;
      linkedIn?: string | null;
    };
  } | null;
  resumeParsedData?: {
    contact?: string | null;
    email?: string | null;
    linkedin_url?: string | null;
    linkedinUrl?: string | null;
    linkedin?: string | null;
    linkedIn?: string | null;
    resume?: {
      Weblinks?: {
        LinkedIn?: string | null;
        Linkedin?: string | null;
      };
      About?: {
        Linkedin?: string | null;
        TotalWorkExperience?: {
          years?: number;
          month?: number;
        };
        TotalInternshipExperience?: {
          years?: number;
          month?: number;
        };
      };
    };
    About?: {
      Linkedin?: string | null;
      TotalWorkExperience?: {
        years?: number;
        month?: number;
      };
      TotalInternshipExperience?: {
        years?: number;
        month?: number;
      };
    };
  } | null;
  screeningQuestions?: CandidateScreeningQA[] | null;
}

export const extractComments = (
  rawComments: CandidateComment | CandidateComment[] | null
): string | undefined => {
  if (Array.isArray(rawComments)) {
    const texts = rawComments
      .map((cm) =>
        typeof cm === "string"
          ? cm
          : (cm?.text ?? cm?.comment ?? cm?.message ?? cm?.value)
      )
      .filter((t) => typeof t === "string" && t.trim().length > 0);
    return texts.length > 0 ? texts.join(", ") : undefined;
  }
  if (typeof rawComments === "string") {
    return rawComments;
  }
  if (rawComments && typeof rawComments === "object") {
    const t = rawComments.text ?? rawComments.comment;
    if (typeof t === "string" && t.trim().length > 0) {
      return t;
    }
  }
  return;
};

export const extractFullTimeExperience = (c: CandidateLean): string => {
  const exp =
    c?.experienceMonths === null || c?.experienceMonths === undefined
      ? null
      : splitExperienceMonths(c.experienceMonths);
  return formatExperience(exp?.years, exp?.months);
};

export const extractEducation = (c: CandidateLean): string => {
  const degree = c.cvGrading?.profile_details?.education_degree_and_field_name;
  const college = c.cvGrading?.profile_details?.college;

  if (college || degree) {
    const collegePart = college ? ` | ${college}` : "";
    return `${degree || ""}${collegePart}`;
  }
  return c.educationalDetails || "N/A";
};

