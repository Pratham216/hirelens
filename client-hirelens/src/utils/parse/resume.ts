import type {
  RecentExperienceEducationFallback,
  ResumeEducationLike,
  ResumeExperienceLike,
} from "@/utils/parse/resume-timeline";

export const formatExperienceLine = (
  role: ResumeExperienceLike | null
): string | undefined => {
  if (!role) {
    return undefined;
  }
  const company = role.Company?.trim() ?? "";
  const title = role.Title?.trim() ?? "";
  if (company && title) {
    return `${company} | ${title}`;
  }
  return company || title || undefined;
};

export const formatEducationLine = (
  edu: ResumeEducationLike | null
): string | undefined => {
  if (!edu) {
    return undefined;
  }
  const degree = (edu.Degree || edu.Course || "").trim();
  const college = edu.College?.trim() ?? "";
  if (degree && college) {
    return `${degree} | ${college}`;
  }
  return degree || college || undefined;
};

export const formatFallbackExperience = (
  fallback?: RecentExperienceEducationFallback
): string | undefined => {
  if (!fallback) {
    return undefined;
  }
  const firstFromDetails = fallback.experienceDetails?.split(" ")[0] ?? "";
  const employer = (fallback.employer || firstFromDetails).trim();
  const designation = (fallback.designation || firstFromDetails).trim();
  if (employer && designation && employer !== designation) {
    return `${employer} | ${designation}`;
  }
  if (employer && designation) {
    return `${employer} | ${designation}`;
  }
  return employer || designation || undefined;
};

export const formatFallbackEducation = (
  fallback?: RecentExperienceEducationFallback
): string | undefined => {
  if (!fallback) {
    return undefined;
  }
  const degree = fallback.degree?.trim() ?? "";
  const college = fallback.college?.trim() ?? "";
  if (degree && college) {
    return `${degree} | ${college}`;
  }
  return degree || college || undefined;
};

const IFRAME_BLANK_SRC = "about:blank";

export type PdfPreviewMode = "iframe-direct" | "pdfjs";

export const clearIframe = (iframe: HTMLIFrameElement | null) => {
  if (!iframe) {
    return;
  }
  iframe.src = IFRAME_BLANK_SRC;
};

function resumePathname(resumeUrl: string): string {
  try {
    return new URL(resumeUrl).pathname.toLowerCase();
  } catch {
    const withoutQuery = resumeUrl.split("?")[0]?.split("#")[0] ?? resumeUrl;
    return withoutQuery.toLowerCase();
  }
}

export const isDocResumeUrl = (resumeUrl: string): boolean => {
  const path = resumePathname(resumeUrl);
  return path.endsWith(".docx") || path.endsWith(".doc");
};

export const isPdfResumeUrl = (resumeUrl: string): boolean => {
  const path = resumePathname(resumeUrl);
  return path.endsWith(".pdf") || path.endsWith("_pdf");
};
