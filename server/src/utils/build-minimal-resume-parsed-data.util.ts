interface TimelineLike {
  Start?: unknown;
  End?: unknown;
}

const pickTimeline = (timeline: unknown): TimelineLike | undefined => {
  if (timeline == null || typeof timeline !== "object") {
    return undefined;
  }
  const t = timeline as TimelineLike;
  const start = typeof t.Start === "string" ? t.Start : null;
  const end = typeof t.End === "string" ? t.End : null;
  if (!(start || end)) {
    return undefined;
  }
  return { Start: start, End: end };
};

const slimExperienceItems = (items: unknown): unknown[] | undefined => {
  if (!Array.isArray(items) || items.length === 0) {
    return undefined;
  }
  return items.map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    const timeline = pickTimeline(row.Timeline);
    return {
      Company: typeof row.Company === "string" ? row.Company : null,
      Title: typeof row.Title === "string" ? row.Title : null,
      ...(timeline ? { Timeline: timeline } : {}),
    };
  });
};

const slimEducationItems = (items: unknown): unknown[] | undefined => {
  if (!Array.isArray(items) || items.length === 0) {
    return undefined;
  }
  return items.map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    const timeline = pickTimeline(row.Timeline);
    return {
      College: typeof row.College === "string" ? row.College : null,
      Degree: typeof row.Degree === "string" ? row.Degree : null,
      Course: typeof row.Course === "string" ? row.Course : null,
      ...(timeline ? { Timeline: timeline } : {}),
    };
  });
};

export function buildMinimalResumeParsedData(
  resumeParsedData: unknown
): Record<string, unknown> | undefined {
  if (resumeParsedData == null || typeof resumeParsedData !== "object") {
    return undefined;
  }

  const root = resumeParsedData as Record<string, unknown>;
  const resume = (root.resume ?? root) as Record<string, unknown>;
  const about = resume.About as Record<string, unknown> | undefined;
  const weblinks = resume.Weblinks as Record<string, unknown> | undefined;

  const minimalAbout: Record<string, unknown> = {};
  if (about?.Email != null) {
    minimalAbout.Email = about.Email;
  }
  if (Array.isArray(about?.Mobile) && about.Mobile.length > 0) {
    minimalAbout.Mobile = about.Mobile;
  }
  if (about?.TotalWorkExperience != null) {
    minimalAbout.TotalWorkExperience = about.TotalWorkExperience;
  }
  if (about?.TotalInternshipExperience != null) {
    minimalAbout.TotalInternshipExperience = about.TotalInternshipExperience;
  }

  const minimalWeblinks: Record<string, unknown> = {};
  if (weblinks?.LinkedIn != null) {
    minimalWeblinks.LinkedIn = weblinks.LinkedIn;
  }

  const work = slimExperienceItems(resume.WorkExperience);
  const internships = slimExperienceItems(resume.Internships);
  const education = slimEducationItems(resume.Education);

  const minimalResume: Record<string, unknown> = {};
  if (Object.keys(minimalAbout).length > 0) {
    minimalResume.About = minimalAbout;
  }
  if (Object.keys(minimalWeblinks).length > 0) {
    minimalResume.Weblinks = minimalWeblinks;
  }
  if (work) {
    minimalResume.WorkExperience = work;
  }
  if (internships) {
    minimalResume.Internships = internships;
  }
  if (education) {
    minimalResume.Education = education;
  }

  if (Object.keys(minimalResume).length === 0) {
    return undefined;
  }

  return { resume: minimalResume };
}
