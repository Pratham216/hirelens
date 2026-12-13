import { normalizeMobileNumbers } from "@hirelens/shared-utils/normalize-mobile-numbers";
import { EMAIL_REGEX } from "../constants/interview-link-email-regex.constants";
import { normalizeCandidateName } from "./normalize-candidate-name.util";

interface AboutFields {
  Name?: string | null;
  Mobile?: string[] | string | null;
  Email?: string | null;
}

interface ResumeWithAbout {
  resume?: {
    About?: AboutFields | null;
  } | null;
}

export function normalizeAboutFields(
  result: ResumeWithAbout | Record<string, unknown>
): void {
  const about = (result as ResumeWithAbout)?.resume?.About;
  if (!about) {
    return;
  }
  if (typeof about.Name === "string") {
    about.Name = normalizeCandidateName(about.Name);
  }
  about.Mobile = normalizeMobileNumbers(about.Mobile);
  if (about.Email) {
    const email = String(about.Email).trim();
    if (!EMAIL_REGEX.test(email)) {
      about.Email = null;
    }
  }
}
