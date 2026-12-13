import type { ParsedResume } from "./post-processor-types.util";

export function isValidUrl(val: string | null | undefined): boolean {
  if (!val) {
    return false;
  }
  const trimmed = val.trim();
  const lower = trimmed.toLowerCase();

  if (
    lower === "udemy" ||
    lower === "coursera" ||
    lower === "github" ||
    lower === "linkedin" ||
    lower === "portfolio" ||
    lower === "website" ||
    lower === "link" ||
    lower === "url" ||
    lower === "certificate" ||
    lower === "credential" ||
    lower === "ibm skillsbuild" ||
    lower === "skillsbuild"
  ) {
    return false;
  }

  if (trimmed.includes(" ")) {
    return false;
  }

  if (!trimmed.includes(".")) {
    return false;
  }

  return true;
}

function isValidUrlOrHandle(
  val: string | null | undefined,
  serviceName: string
): boolean {
  if (!val) {
    return false;
  }
  const trimmed = val.trim();
  const lower = trimmed.toLowerCase();
  const serviceLower = serviceName.toLowerCase();

  if (
    lower === serviceLower ||
    lower === `${serviceLower} link` ||
    lower === `${serviceLower} profile` ||
    lower === "url" ||
    lower === "link"
  ) {
    return false;
  }
  return true;
}

function normalizeWeblinkKeys(
  weblinks: Record<string, string | null | undefined>
): void {
  const originalWeblinks = { ...weblinks };
  for (const key of Object.keys(originalWeblinks)) {
    const lowerKey = key.toLowerCase();
    const val = originalWeblinks[key];
    if (lowerKey === "linkedin") {
      delete weblinks[key];
      weblinks.LinkedIn = val;
    } else if (lowerKey === "github") {
      delete weblinks[key];
      weblinks.GitHub = val;
    } else if (lowerKey === "portfolio") {
      delete weblinks[key];
      weblinks.Portfolio = val;
    }
  }
}

function validateGeneralWeblinks(
  weblinks: Record<string, string | null | undefined>
): void {
  for (const key of Object.keys(weblinks)) {
    const val = weblinks[key];
    const lowerKey = key.toLowerCase();
    if (
      lowerKey !== "linkedin" &&
      lowerKey !== "github" &&
      lowerKey !== "portfolio" &&
      val &&
      !isValidUrl(val)
    ) {
      weblinks[key] = null;
    }
  }
}

function validateWeblinkHandles(result: ParsedResume): void {
  if (
    result.resume.About?.Linkedin &&
    !isValidUrlOrHandle(result.resume.About.Linkedin, "LinkedIn")
  ) {
    result.resume.About.Linkedin = null;
  }
  if (
    result.resume.Weblinks?.LinkedIn &&
    !isValidUrlOrHandle(result.resume.Weblinks.LinkedIn, "LinkedIn")
  ) {
    result.resume.Weblinks.LinkedIn = null;
  }
  if (
    result.resume.Weblinks?.GitHub &&
    !isValidUrlOrHandle(result.resume.Weblinks.GitHub, "GitHub")
  ) {
    result.resume.Weblinks.GitHub = null;
  }
  if (
    result.resume.Weblinks?.Portfolio &&
    !isValidUrlOrHandle(result.resume.Weblinks.Portfolio, "Portfolio")
  ) {
    result.resume.Weblinks.Portfolio = null;
  }
}

function syncAboutAndWeblinksLinkedIn(result: ParsedResume): void {
  if (result.resume.About?.Linkedin && !result.resume.Weblinks?.LinkedIn) {
    if (!result.resume.Weblinks) {
      result.resume.Weblinks = {};
    }
    result.resume.Weblinks.LinkedIn = result.resume.About.Linkedin;
  }
  if (result.resume.Weblinks?.LinkedIn && !result.resume.About?.Linkedin) {
    if (!result.resume.About) {
      result.resume.About = {
        Name: null,
        Mobile: [],
        Email: null,
        Linkedin: null,
        About: null,
      };
    }
    result.resume.About.Linkedin = result.resume.Weblinks.LinkedIn;
  }
}

export function syncWeblinksAndLinkedIn(result: ParsedResume): void {
  if (!result.resume.Weblinks) {
    result.resume.Weblinks = {};
  }

  normalizeWeblinkKeys(result.resume.Weblinks);
  validateGeneralWeblinks(result.resume.Weblinks);
  validateWeblinkHandles(result);
  syncAboutAndWeblinksLinkedIn(result);
}
