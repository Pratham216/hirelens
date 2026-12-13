import { normalizeMobileNumbers } from "@hirelens/shared-utils/normalize-mobile-numbers";
import { getBadEmailReason } from "./get-bad-email-reason.util";
import { getBadNameReason } from "./get-bad-name-reason.util";

export interface ParsedResumeLike {
  resume?: {
    About?: {
      Name?: string | null;
      Email?: string | null;
      Mobile?: string[] | string | null;
    } | null;
    WorkExperience?: Array<{
      Timeline?: { Start?: string | null; End?: string | null } | null;
      Company?: string | null;
      Title?: string | null;
    }>;
    Internships?: Array<{
      Timeline?: { Start?: string | null; End?: string | null } | null;
    }>;
    Education?: Array<{
      College?: string | null;
      Degree?: string | null;
    }>;
  };
}

export interface ContactDiagnostics {
  missingName: boolean;
  badNameReason: ReturnType<typeof getBadNameReason>;
  badEmail: boolean;
  badEmailReason: ReturnType<typeof getBadEmailReason>;
  missingPhone: boolean;
  parsedName: string | null;
  parsedEmail: string | null;
  parsedMobile: string[];
}

export function getContactDiagnostics(
  result: ParsedResumeLike
): ContactDiagnostics {
  const about = result.resume?.About;
  const parsedEmail =
    typeof about?.Email === "string"
      ? about.Email.trim()
      : (about?.Email ?? null);
  const parsedName =
    typeof about?.Name === "string" ? about.Name.trim() : (about?.Name ?? null);
  const parsedMobile = normalizeMobileNumbers(about?.Mobile ?? null);
  const badEmailReason = getBadEmailReason(parsedEmail);
  const badNameReason = getBadNameReason(
    typeof parsedName === "string" ? parsedName : (about?.Name ?? null)
  );
  return {
    missingName: badNameReason !== null,
    badNameReason,
    badEmail: badEmailReason !== null,
    badEmailReason,
    missingPhone: parsedMobile.length === 0,
    parsedName: typeof parsedName === "string" ? parsedName : null,
    parsedEmail: typeof parsedEmail === "string" ? parsedEmail : null,
    parsedMobile,
  };
}
