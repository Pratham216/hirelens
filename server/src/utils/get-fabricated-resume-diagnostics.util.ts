import { normalizeMobileNumbers } from "@hirelens/shared-utils/normalize-mobile-numbers";
import type { FabricatedResumeParseLike } from "../types/fabricated-resume-parse.type";
import { getBadEmailReason } from "./get-bad-email-reason.util";
import { isFabricatedResumeParse } from "./is-fabricated-resume-parse.util";
import {
  isPlaceholderResumeCompany,
  isPlaceholderResumeSchool,
} from "./is-placeholder-resume-organization.util";
import { isPlaceholderResumePhone } from "./is-placeholder-resume-phone.util";

type FabricatedReason =
  | "placeholder_email"
  | "placeholder_phone"
  | "placeholder_company"
  | "placeholder_school";

export interface FabricatedResumeDiagnostics {
  fabricated: boolean;
  fabricatedReasons: FabricatedReason[];
  placeholderEmail: boolean;
  placeholderPhone: boolean;
  placeholderCompanyOrSchool: boolean;
}

function hasPlaceholderCompany(
  result: FabricatedResumeParseLike,
  rawText?: string | null
): boolean {
  for (const job of result.resume?.WorkExperience ?? []) {
    if (isPlaceholderResumeCompany(job?.Company, rawText)) {
      return true;
    }
  }
  return false;
}

function hasPlaceholderSchool(
  result: FabricatedResumeParseLike,
  rawText?: string | null
): boolean {
  for (const school of result.resume?.Education ?? []) {
    if (isPlaceholderResumeSchool(school?.College, rawText)) {
      return true;
    }
  }
  return false;
}

export function getFabricatedResumeDiagnostics(
  result: FabricatedResumeParseLike | null | undefined,
  rawText?: string | null
): FabricatedResumeDiagnostics {
  if (!result?.resume) {
    return {
      fabricated: false,
      fabricatedReasons: [],
      placeholderEmail: false,
      placeholderPhone: false,
      placeholderCompanyOrSchool: false,
    };
  }

  const placeholderEmail =
    getBadEmailReason(result.resume.About?.Email) === "placeholder_domain";
  const phones = normalizeMobileNumbers(result.resume.About?.Mobile ?? null);
  const placeholderPhone = phones.some((phone) =>
    isPlaceholderResumePhone(phone)
  );
  const placeholderCompany = hasPlaceholderCompany(result, rawText);
  const placeholderSchool = hasPlaceholderSchool(result, rawText);
  const placeholderCompanyOrSchool = placeholderCompany || placeholderSchool;

  const fabricatedReasons: FabricatedReason[] = [];
  if (placeholderEmail) {
    fabricatedReasons.push("placeholder_email");
  }
  if (placeholderPhone) {
    fabricatedReasons.push("placeholder_phone");
  }
  if (placeholderCompany) {
    fabricatedReasons.push("placeholder_company");
  }
  if (placeholderSchool) {
    fabricatedReasons.push("placeholder_school");
  }

  return {
    fabricated: isFabricatedResumeParse(result, rawText),
    fabricatedReasons,
    placeholderEmail,
    placeholderPhone,
    placeholderCompanyOrSchool,
  };
}
