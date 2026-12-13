import {
  cleanupTempResumeFile,
  downloadResumeToTempFile,
} from "@services/aws-s3/download-resume-to-temp-file.util";
import { z } from "zod";
import { isSafeFetchUrl } from "../../utils/assert-safe-fetch-url.util";
import { logger } from "../../utils/logger";
import { normalizeAboutFields } from "../../utils/normalize-about-fields.util";
import {
  getCachedResumeParseByContent,
  setCachedResumeParseByContent,
} from "../../utils/resume-parse-cache.util";
import { getEnv } from "../../utils/runtime-config.util";
import { GPTResumeSchema } from "../external/schemas/resume.schema";
import { parsePrimaryOrVisionFallback } from "../openai/gpt-resume-parser/parse-flow";
import { resolveTextAndOcr } from "../openai/gpt-resume-parser/resolve-input";
import type { ParsedResume } from "../openai/utils/gpt-resume-post-processing/post-processor-types.util";
import {
  calculateTotalInternshipExperience,
  calculateTotalWorkExperience,
} from "../openai/utils/gpt-resume-post-processing/timeline-duration.util";

export interface ParseResumeWithPrathamFallbackOptions {
  taskId?: string;

  context?: string;

  checkFabricatedParse?: boolean;
}

const downloadSchema = z.object({
  tempFilePath: z.string(),
  ext: z.string(),
  contentHash: z.string(),
});

async function fetchResumeDownload(fileUrl: string) {
  if (!isSafeFetchUrl(fileUrl)) {
    return Promise.reject(new Error("Blocked resume url"));
  }
  return downloadSchema.parse(await downloadResumeToTempFile(fileUrl));
}

function isMockResumeParseEnabled(): boolean {
  const flag = getEnv("E2E_MOCK_RESUME_PARSE");
  return flag === "1" || flag === "true";
}

function buildMockParsedResume(): ParsedResume {
  return GPTResumeSchema.parse({
    resume: {
      About: {
        Name: "Eve Cand",
        Mobile: [],
        Email: "e2e.candidate@e2ecorp.com",
        Linkedin: null,
        About: "Senior QA Engineer, 3 years experience.",
      },
      WorkExperience: [
        {
          Timeline: null,
          Title: "Senior QA Engineer",
          Company: "E2E Corp",
          Location: null,
          Skills: ["Playwright", "TypeScript", "Node.js"],
          Type: "Full Time",
          Description: ["Senior QA Engineer, 3 years experience."],
        },
      ],
      Internships: [],
      Projects: [],
      Publications: [],
      Education: [],
      CandidateOverall: {
        Skills: ["Playwright", "TypeScript", "Node.js"],
        LookingFor: null,
        Hobbies: [],
        SpokenLanguages: [],
        Extracurriculars: [],
        Awards: [],
        Achievements: [],
        Certificates: [],
      },
      Weblinks: null,
      Misc: null,
    },
  });
}

export async function parseResumeWithPrathamFallback(
  fileUrl: string,
  options?: ParseResumeWithPrathamFallbackOptions
): Promise<ParsedResume> {
  const checkFabricatedParse = options?.checkFabricatedParse === true;

  const download = await fetchResumeDownload(fileUrl);

  const contentCached = await getCachedResumeParseByContent(
    download.contentHash
  );
  if (contentCached) {
    logger.info(
      `Resume parse cache hit hash=${download.contentHash.slice(0, 12)} task=${options?.taskId ?? "?"}`
    );
    const cached = GPTResumeSchema.parse(contentCached.parsedData);
    calculateTotalWorkExperience(cached);
    calculateTotalInternshipExperience(cached);
    return cached;
  }
  logger.info(
    `Resume parse cache miss hash=${download.contentHash.slice(0, 12)} task=${options?.taskId ?? "?"}`
  );

  const resolved = await resolveTextAndOcr(download.tempFilePath, download.ext);

  try {
    const parsed = isMockResumeParseEnabled()
      ? buildMockParsedResume()
      : await parsePrimaryOrVisionFallback({
          fileUrl,
          tempFilePath: download.tempFilePath,
          ext: download.ext,
          rawText: resolved.rawText,
          isImageFlow: resolved.isImageFlow,
          imageBuffers: resolved.imageBuffers,
          mimeType: resolved.mimeType,
          routeTrigger: resolved.routeTrigger,
          parseOptions: { checkFabricatedParse },
        });
    normalizeAboutFields(parsed);
    await setCachedResumeParseByContent(download.contentHash, {
      parsedData: { resume: parsed.resume },
      parserUsed: "pratham",
    });
    return parsed;
  } finally {
    cleanupTempResumeFile(download.tempFilePath);
  }
}
