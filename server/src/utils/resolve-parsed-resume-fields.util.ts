import type { ExperienceSources } from "@utils/resolve-experience-months.util";

function collectWeblinksLinks(weblinks: unknown, into: unknown[]): void {
  if (typeof weblinks !== "object" || weblinks === null) {
    return;
  }
  if ("LinkedIn" in weblinks) {
    into.push(weblinks.LinkedIn);
  }
  if ("Linkedin" in weblinks) {
    into.push(weblinks.Linkedin);
  }
}

function collectContainerLinks(container: unknown, into: unknown[]): void {
  if (typeof container !== "object" || container === null) {
    return;
  }
  if ("Weblinks" in container) {
    collectWeblinksLinks(container.Weblinks, into);
  }
  if ("About" in container) {
    const about: unknown = container.About;
    if (typeof about === "object" && about !== null && "Linkedin" in about) {
      into.push(about.Linkedin);
    }
  }
}

export function collectLinkedinCandidates(value: unknown): unknown[] {
  const candidates: unknown[] = [];
  if (typeof value !== "object" || value === null) {
    return candidates;
  }
  if ("resume" in value) {
    collectContainerLinks(value.resume, candidates);
  }
  collectContainerLinks(value, candidates);
  return candidates;
}

function readTotalWorkExperience(
  aboutHolder: unknown
): { years?: unknown; month?: unknown } | undefined {
  if (typeof aboutHolder !== "object" || aboutHolder === null) {
    return undefined;
  }
  if (!("About" in aboutHolder)) {
    return undefined;
  }
  const about: unknown = aboutHolder.About;
  if (
    typeof about !== "object" ||
    about === null ||
    !("TotalWorkExperience" in about)
  ) {
    return undefined;
  }
  const total: unknown = about.TotalWorkExperience;
  if (typeof total !== "object" || total === null) {
    return undefined;
  }
  let years: unknown;
  let month: unknown;
  if ("years" in total && typeof total.years === "number") {
    years = total.years;
  }
  if ("month" in total && typeof total.month === "number") {
    month = total.month;
  }
  if (years === undefined && month === undefined) {
    return undefined;
  }
  return { years, month };
}

export function toExperienceResumeData(
  value: unknown
): ExperienceSources["resumeParsedData"] {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }
  const out: {
    resume?: {
      About?: {
        TotalWorkExperience?: { years?: unknown; month?: unknown };
      };
    };
    About?: {
      TotalWorkExperience?: { years?: unknown; month?: unknown };
    };
  } = {};
  if ("resume" in value) {
    const resumeWork = readTotalWorkExperience(value.resume);
    if (resumeWork !== undefined) {
      out.resume = { About: { TotalWorkExperience: resumeWork } };
    }
  }
  const rootWork = readTotalWorkExperience(value);
  if (rootWork !== undefined) {
    out.About = { TotalWorkExperience: rootWork };
  }
  if (Object.keys(out).length === 0) {
    return undefined;
  }
  return out;
}
